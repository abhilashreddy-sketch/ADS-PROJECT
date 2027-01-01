import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  getDbPath,
  initDatabase,
  persistDb,
  queryAll,
  queryOne,
  runSql,
  SEED_IMAGES,
} from './db.js';
import {
  optionalAuth,
  publicUser,
  requireAdmin,
  requireAuth,
  signToken,
} from './auth.js';

const app = express();
const allowedOrigins = process.env.FRONTEND_ORIGIN
  ? process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim())
  : true;
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '6mb' }));

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '../..');

const demoExe =
  process.env.PROPERTY_INDEX_EXE ||
  path.join(rootDir, 'cpp-engine/build-win/property_index.exe');
const cliExe =
  process.env.PROPERTY_INDEX_CLI_EXE ||
  path.join(rootDir, 'cpp-engine/build-win/property_index_cli.exe');

await initDatabase();

// ============================================================================
// Helpers
// ============================================================================

function sanitizeField(val) {
  return String(val ?? '').replace(/[\t\r\n]+/g, ' ').trim();
}

function getAllPropsFromDb() {
  return queryAll('SELECT * FROM properties ORDER BY id ASC');
}

function propToLine(p) {
  return [
    Number(p.id),
    sanitizeField(p.name),
    sanitizeField(p.location),
    Number(p.price) || 0,
    Number(p.bedrooms) || 0,
    Number(p.bathrooms) || 0,
    Number(p.area) || 0,
    sanitizeField(p.type || 'Apartment'),
    sanitizeField(p.description || ''),
  ].join('\t');
}

function runCppCli(stdinPayload, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const child = spawn(cliExe, [], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('C++ engine timed out'));
    }, timeoutMs);

    child.stdout.on('data', (chunk) => (stdout += chunk.toString('utf8')));
    child.stderr.on('data', (chunk) => (stderr += chunk.toString('utf8')));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(new Error(`C++ CLI engine failed to start (${cliExe}): ${err.message}`));
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(new Error(stderr.trim() || stdout.trim() || `Engine exited with code ${code}`));
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (parseErr) {
        reject(new Error(`Invalid JSON from C++ engine: ${parseErr.message}`));
      }
    });
    child.stdin.write(stdinPayload);
    child.stdin.end();
  });
}

function buildPropsInput(header, list, trailingLines = []) {
  return [header, String(list.length), ...list.map(propToLine), ...trailingLines].join('\n') + '\n';
}

function normalizeTreeType(t) {
  const s = String(t || '').toLowerCase();
  if (s === 'bst') return 'bst';
  if (s === 'avl' || s === 'avltree') return 'avl';
  if (s === 'rb' || s === 'red-black' || s === 'rbtree' || s === 'redblack') return 'rb';
  return null;
}

function validatePropertyBody(body, requireId = true) {
  const errors = [];
  if (requireId) {
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) errors.push('Property ID must be a positive integer.');
  }
  if (!body.name || !String(body.name).trim()) errors.push('Property title/name is required.');
  if (!body.location || !String(body.location).trim()) errors.push('Location is required.');
  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) errors.push('Price must be a non-negative number.');
  const bedrooms = Number(body.bedrooms ?? 1);
  if (!Number.isInteger(bedrooms) || bedrooms < 0) errors.push('Bedrooms must be a non-negative integer.');
  const bathrooms = Number(body.bathrooms ?? 1);
  if (!Number.isInteger(bathrooms) || bathrooms < 0) errors.push('Bathrooms must be a non-negative integer.');
  const area = Number(body.area ?? 0);
  if (!Number.isFinite(area) || area < 0) errors.push('Area must be a non-negative number.');
  return errors;
}

function isValidImageUrl(url) {
  if (!url) return true;
  const s = String(url).trim();
  return s.startsWith('https://') || s.startsWith('http://') || s.startsWith('data:image/');
}

function getUserFavoriteIds(userId) {
  if (!userId) return new Set();
  const rows = queryAll('SELECT property_id FROM favorites WHERE user_id = ?', [userId]);
  return new Set(rows.map((r) => r.property_id));
}

function formatProperty(row, favSet = new Set()) {
  if (!row) return null;
  return {
    ...row,
    is_favorite: favSet.has(row.id),
  };
}

// ============================================================================
// Health & Original C++ Demo
// ============================================================================

app.get('/api/health', (_req, res) => {
  const propCount = queryOne('SELECT COUNT(*) AS c FROM properties')?.c ?? 0;
  const userCount = queryOne('SELECT COUNT(*) AS c FROM users')?.c ?? 0;
  const bmCount = queryOne('SELECT COUNT(*) AS c FROM benchmarks')?.c ?? 0;
  res.json({
    status: 'ok',
    service: 'PropertyIndex Pro API',
    database: 'SQLite (sql.js)',
    dbPath: path.basename(getDbPath()),
    cliAvailable: fs.existsSync(cliExe),
    demoAvailable: fs.existsSync(demoExe),
    propertyCount: propCount,
    userCount,
    benchmarkCount: bmCount,
  });
});

app.get('/api/engine-demo', (_req, res) => {
  const child = spawn(demoExe, [], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (err += d));
  child.on('error', (e) =>
    res.status(500).json({ error: 'C++ engine could not start', detail: e.message, executable: demoExe })
  );
  child.on('close', (code) => {
    if (res.headersSent) return;
    if (code !== 0) return res.status(500).json({ error: 'C++ engine failed', detail: err, code });
    res.type('text/plain').send(out);
  });
});

// ============================================================================
// Authentication & Profile
// ============================================================================

app.post('/api/auth/register', (req, res) => {
  const name = sanitizeField(req.body.name);
  const email = sanitizeField(req.body.email).toLowerCase();
  const password = String(req.body.password || '');
  const phone = sanitizeField(req.body.phone || '');

  if (!name || name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const existing = queryOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

  const hash = bcrypt.hashSync(password, 10);
  runSql(
    'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
    [name, email, hash, 'user', phone],
    true
  );
  const user = queryOne('SELECT id, name, email, role, phone, bio, created_at FROM users WHERE email = ?', [email]);
  const token = signToken(user);
  res.status(201).json({ token, user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const email = sanitizeField(req.body.email).toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const favCount = queryOne('SELECT COUNT(*) AS c FROM favorites WHERE user_id = ?', [req.user.id])?.c ?? 0;
  const myListings = queryOne('SELECT COUNT(*) AS c FROM properties WHERE owner_id = ?', [req.user.id])?.c ?? 0;
  res.json({ user: publicUser(req.user), stats: { favorites: favCount, listings: myListings } });
});

app.put('/api/auth/profile', requireAuth, (req, res) => {
  const name = sanitizeField(req.body.name ?? req.user.name);
  const phone = sanitizeField(req.body.phone ?? req.user.phone);
  const bio = sanitizeField(req.body.bio ?? req.user.bio);
  if (!name || name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });

  runSql('UPDATE users SET name = ?, phone = ?, bio = ? WHERE id = ?', [name, phone, bio, req.user.id], true);
  // Keep owner_name consistent on user's properties
  runSql('UPDATE properties SET owner_name = ? WHERE owner_id = ?', [name, req.user.id], true);

  const updated = queryOne('SELECT id, name, email, role, phone, bio, created_at FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: publicUser(updated) });
});

// ============================================================================
// Property Search, Filter, Pagination & CRUD
// ============================================================================

app.get('/api/properties/suggestions', (req, res) => {
  const q = sanitizeField(req.query.q).toLowerCase();
  if (!q) return res.json({ suggestions: [] });
  const rows = queryAll(
    `SELECT DISTINCT id, name, location, city FROM properties
     WHERE LOWER(name) LIKE ? OR LOWER(location) LIKE ? OR LOWER(city) LIKE ? OR CAST(id AS TEXT) LIKE ?
     LIMIT 8`,
    [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`]
  );
  res.json({ suggestions: rows });
});

app.get('/api/properties', optionalAuth, (req, res) => {
  const where = [];
  const params = [];
  const { q, location, city, type, listing_type, minPrice, maxPrice, bedrooms, bathrooms, minArea, status, ownerOnly, sortBy, order, page, limit } = req.query;

  if (listing_type && listing_type !== 'all') {
    where.push('LOWER(listing_type) = ?');
    params.push(sanitizeField(listing_type).toLowerCase());
  }

  if (q) {
    const like = `%${sanitizeField(q).toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(location) LIKE ? OR LOWER(city) LIKE ? OR LOWER(type) LIKE ? OR CAST(id AS TEXT) LIKE ?)');
    params.push(like, like, like, like, like);
  }
  if (location) {
    where.push('LOWER(location) LIKE ?');
    params.push(`%${sanitizeField(location).toLowerCase()}%`);
  }
  if (city) {
    where.push('LOWER(city) LIKE ?');
    params.push(`%${sanitizeField(city).toLowerCase()}%`);
  }
  if (type && type !== 'All') {
    where.push('LOWER(type) = ?');
    params.push(sanitizeField(type).toLowerCase());
  }
  if (status && status !== 'all') {
    where.push('status = ?');
    params.push(status === 'sold' ? 'sold' : 'available');
  }
  if (minPrice !== undefined && minPrice !== '') {
    where.push('price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.push('price <= ?');
    params.push(Number(maxPrice));
  }
  if (bedrooms !== undefined && bedrooms !== '') {
    where.push('bedrooms >= ?');
    params.push(Number(bedrooms));
  }
  if (bathrooms !== undefined && bathrooms !== '') {
    where.push('bathrooms >= ?');
    params.push(Number(bathrooms));
  }
  if (minArea !== undefined && minArea !== '') {
    where.push('area >= ?');
    params.push(Number(minArea));
  }
  if (ownerOnly === 'true' && req.user) {
    where.push('owner_id = ?');
    params.push(req.user.id);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderMap = {
    id: 'id ASC',
    price_asc: 'price ASC',
    price_desc: 'price DESC',
    newest: 'created_at DESC, id DESC',
    area: 'area DESC',
    price: String(order).toLowerCase() === 'desc' ? 'price DESC' : 'price ASC',
    bedrooms: String(order).toLowerCase() === 'desc' ? 'bedrooms DESC' : 'bedrooms ASC',
    name: String(order).toLowerCase() === 'desc' ? 'name DESC' : 'name ASC',
  };
  const orderSql = orderMap[String(sortBy)] || 'id ASC';

  const totalFiltered = queryOne(`SELECT COUNT(*) AS c FROM properties ${whereSql}`, params)?.c ?? 0;
  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.max(1, Math.min(100, Number(limit) || 100));
  const offset = (pageNum - 1) * pageSize;

  const rows = queryAll(
    `SELECT * FROM properties ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  );

  const favSet = getUserFavoriteIds(req.user?.id);
  const agg = queryOne('SELECT COUNT(*) AS total, AVG(price) AS avgPrice, MIN(price) AS minPrice, MAX(price) AS maxPrice FROM properties');
  const availCount = queryOne("SELECT COUNT(*) AS c FROM properties WHERE status = 'available'")?.c ?? 0;
  const soldCount = queryOne("SELECT COUNT(*) AS c FROM properties WHERE status = 'sold'")?.c ?? 0;

  res.json({
    properties: rows.map((r) => formatProperty(r, favSet)),
    pagination: { page: pageNum, limit: pageSize, total: totalFiltered, totalPages: Math.max(1, Math.ceil(totalFiltered / pageSize)) },
    stats: {
      total: agg?.total ?? 0,
      filtered: totalFiltered,
      available: availCount,
      sold: soldCount,
      avgPrice: Math.round(agg?.avgPrice ?? 0),
      minPrice: agg?.minPrice ?? 0,
      maxPrice: agg?.maxPrice ?? 0,
    },
  });
});

app.get('/api/properties/:id', optionalAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid property ID.' });
  const row = queryOne('SELECT * FROM properties WHERE id = ?', [id]);
  try {
    const tree = normalizeTreeType(req.query.tree) || 'avl';
    const allProps = getAllPropsFromDb();
    const data = await runCppCli(buildPropsInput('OP', allProps, [`${tree}\tsearch\t${id}`]));
    if (!row || !data.operation.found) {
      return res.status(404).json({ error: `Property ${id} not found.`, operation: data.operation });
    }
    const favSet = getUserFavoriteIds(req.user?.id);
    res.json({
      property: formatProperty(row, favSet),
      tree,
      operation: data.operation,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/properties', optionalAuth, async (req, res) => {
  const errors = validatePropertyBody(req.body, true);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  if (!isValidImageUrl(req.body.image_url)) {
    return res.status(400).json({ error: 'Image must be an http(s) URL or data:image URI.' });
  }
  const id = Number(req.body.id);
  if (queryOne('SELECT id FROM properties WHERE id = ?', [id])) {
    return res.status(409).json({ error: `Property ID ${id} already exists (duplicate rejected).` });
  }

  const ownerId = req.user ? req.user.id : null;
  const ownerName = req.user ? req.user.name : sanitizeField(req.body.owner_name || 'Guest Owner');
  const imageUrl = req.body.image_url ? String(req.body.image_url).trim() : SEED_IMAGES[id % SEED_IMAGES.length];
  const status = req.body.status === 'sold' ? 'sold' : 'available';

  runSql(
    `INSERT INTO properties
     (id, name, description, type, price, location, city, state, area, bedrooms, bathrooms, furnishing, owner_id, owner_name, image_url, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      sanitizeField(req.body.name),
      sanitizeField(req.body.description || ''),
      sanitizeField(req.body.type || 'Apartment'),
      Number(req.body.price),
      sanitizeField(req.body.location),
      sanitizeField(req.body.city || 'Hyderabad'),
      sanitizeField(req.body.state || 'Telangana'),
      Number(req.body.area ?? 0),
      Number(req.body.bedrooms ?? 1),
      Number(req.body.bathrooms ?? 1),
      sanitizeField(req.body.furnishing || 'Semi-Furnished'),
      ownerId,
      ownerName,
      imageUrl,
      status,
    ],
    true
  );

  const created = queryOne('SELECT * FROM properties WHERE id = ?', [id]);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.status(201).json({ property: created, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/properties/:id', optionalAuth, async (req, res) => {
  const oldId = Number(req.params.id);
  const existing = queryOne('SELECT * FROM properties WHERE id = ?', [oldId]);
  if (!existing) return res.status(404).json({ error: `Property ${oldId} not found.` });

  if (existing.owner_id && req.user && req.user.role !== 'admin' && req.user.id !== existing.owner_id) {
    return res.status(403).json({ error: 'You can only edit your own properties.' });
  }

  const newId = req.body.id !== undefined ? Number(req.body.id) : oldId;
  const merged = { ...existing, ...req.body, id: newId };
  const errors = validatePropertyBody(merged, true);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  if (!isValidImageUrl(merged.image_url)) {
    return res.status(400).json({ error: 'Invalid image URL.' });
  }
  if (newId !== oldId && queryOne('SELECT id FROM properties WHERE id = ?', [newId])) {
    return res.status(409).json({ error: `Target property ID ${newId} already exists.` });
  }

  // Consistency-safe re-key: delete old key and insert new record
  if (newId !== oldId) {
    runSql('DELETE FROM properties WHERE id = ?', [oldId]);
    runSql(
      `INSERT INTO properties
       (id, name, description, type, price, location, city, state, area, bedrooms, bathrooms, furnishing, owner_id, owner_name, image_url, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        newId,
        sanitizeField(merged.name),
        sanitizeField(merged.description || ''),
        sanitizeField(merged.type || 'Apartment'),
        Number(merged.price),
        sanitizeField(merged.location),
        sanitizeField(merged.city || 'Hyderabad'),
        sanitizeField(merged.state || 'Telangana'),
        Number(merged.area ?? 0),
        Number(merged.bedrooms ?? 1),
        Number(merged.bathrooms ?? 1),
        sanitizeField(merged.furnishing || 'Semi-Furnished'),
        existing.owner_id,
        existing.owner_name,
        merged.image_url || existing.image_url,
        merged.status === 'sold' ? 'sold' : 'available',
        existing.created_at,
      ],
      true
    );
  } else {
    runSql(
      `UPDATE properties
       SET name=?, description=?, type=?, price=?, location=?, city=?, state=?, area=?, bedrooms=?, bathrooms=?, furnishing=?, image_url=?, status=?, updated_at=datetime('now')
       WHERE id=?`,
      [
        sanitizeField(merged.name),
        sanitizeField(merged.description || ''),
        sanitizeField(merged.type || 'Apartment'),
        Number(merged.price),
        sanitizeField(merged.location),
        sanitizeField(merged.city || 'Hyderabad'),
        sanitizeField(merged.state || 'Telangana'),
        Number(merged.area ?? 0),
        Number(merged.bedrooms ?? 1),
        Number(merged.bathrooms ?? 1),
        sanitizeField(merged.furnishing || 'Semi-Furnished'),
        merged.image_url || existing.image_url,
        merged.status === 'sold' ? 'sold' : 'available',
        oldId,
      ],
      true
    );
  }

  const updated = queryOne('SELECT * FROM properties WHERE id = ?', [newId]);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json({ property: updated, rekeyed: newId !== oldId, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/properties/:id/status', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT * FROM properties WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Property not found.' });
  if (existing.owner_id && req.user.role !== 'admin' && req.user.id !== existing.owner_id) {
    return res.status(403).json({ error: 'Not authorized to change this property status.' });
  }
  const status = req.body.status === 'sold' ? 'sold' : 'available';
  runSql("UPDATE properties SET status = ?, updated_at = datetime('now') WHERE id = ?", [status, id], true);
  res.json({ property: queryOne('SELECT * FROM properties WHERE id = ?', [id]) });
});

app.delete('/api/properties/:id', optionalAuth, async (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT * FROM properties WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: `Property ${id} not found.` });
  if (existing.owner_id && req.user && req.user.role !== 'admin' && req.user.id !== existing.owner_id) {
    return res.status(403).json({ error: 'You can only delete your own properties.' });
  }
  runSql('DELETE FROM properties WHERE id = ?', [id], true);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json({ deleted: existing, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Favorites
app.get('/api/favorites', requireAuth, (req, res) => {
  const rows = queryAll(
    `SELECT p.* FROM properties p
     INNER JOIN favorites f ON f.property_id = p.id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [req.user.id]
  );
  res.json({ properties: rows.map((r) => ({ ...r, is_favorite: true })) });
});

app.post('/api/properties/:id/favorite', requireAuth, (req, res) => {
  const propId = Number(req.params.id);
  if (!queryOne('SELECT id FROM properties WHERE id = ?', [propId])) {
    return res.status(404).json({ error: 'Property not found.' });
  }
  const existing = queryOne('SELECT 1 AS ok FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, propId]);
  if (existing) {
    runSql('DELETE FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, propId], true);
    return res.json({ favorited: false, property_id: propId });
  }
  runSql('INSERT INTO favorites (user_id, property_id) VALUES (?, ?)', [req.user.id, propId], true);
  res.json({ favorited: true, property_id: propId });
});

// ============================================================================
// Admin Dashboard API (Protected: admin role required)
// ============================================================================

app.get('/api/admin/stats', requireAuth, requireAdmin, (_req, res) => {
  const totalUsers = queryOne('SELECT COUNT(*) AS c FROM users')?.c ?? 0;
  const totalProperties = queryOne('SELECT COUNT(*) AS c FROM properties')?.c ?? 0;
  const availableProperties = queryOne("SELECT COUNT(*) AS c FROM properties WHERE status = 'available'")?.c ?? 0;
  const soldProperties = queryOne("SELECT COUNT(*) AS c FROM properties WHERE status = 'sold'")?.c ?? 0;
  const totalBenchmarks = queryOne('SELECT COUNT(*) AS c FROM benchmarks')?.c ?? 0;
  const recentProperties = queryAll('SELECT id, name, location, price, status, owner_name, created_at FROM properties ORDER BY created_at DESC, id DESC LIMIT 6');
  const recentUsers = queryAll('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC, id DESC LIMIT 6');
  const byType = queryAll('SELECT type, COUNT(*) AS count FROM properties GROUP BY type ORDER BY count DESC');

  res.json({
    totalUsers,
    totalProperties,
    availableProperties,
    soldProperties,
    totalBenchmarks,
    recentProperties,
    recentUsers,
    byType,
  });
});

app.get('/api/admin/users', requireAuth, requireAdmin, (_req, res) => {
  const users = queryAll('SELECT id, name, email, role, phone, created_at FROM users ORDER BY id ASC');
  res.json({ users });
});

app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: 'Cannot delete your own admin account.' });
  runSql('DELETE FROM users WHERE id = ?', [id], true);
  res.json({ deleted: id });
});

// ============================================================================
// Tree Snapshot & Interactive Visualizer Operations (Real C++17 Engine)
// ============================================================================

app.get('/api/trees', async (_req, res) => {
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trees/:type', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type. Use bst, avl, or rb.' });
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json({ ...snapshot[tree], validation: snapshot.validation[tree] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/insert', optionalAuth, async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const id = Number(req.body.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Key / Property ID must be a positive integer.' });
  }
  const rec = {
    id,
    name: sanitizeField(req.body.name || `Property ${id}`),
    location: sanitizeField(req.body.location || 'Hyderabad'),
    price: Number(req.body.price ?? 5000000),
    bedrooms: Number(req.body.bedrooms ?? 2),
    bathrooms: Number(req.body.bathrooms ?? 2),
    area: Number(req.body.area ?? 1200),
    type: sanitizeField(req.body.type || 'Apartment'),
    description: sanitizeField(req.body.description || 'Added from interactive tree visualizer.'),
  };
  try {
    const allProps = getAllPropsFromDb();
    const out = await runCppCli(buildPropsInput('OP', allProps, [`${tree}\tinsert\t${id}`, propToLine(rec)]));
    if (out.operation.success && req.body.persist !== false) {
      runSql(
        `INSERT OR IGNORE INTO properties (id, name, description, type, price, location, city, state, area, bedrooms, bathrooms, owner_id, owner_name, image_url, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Hyderabad', 'Telangana', ?, ?, ?, ?, ?, ?, 'available')`,
        [rec.id, rec.name, rec.description, rec.type, rec.price, rec.location, rec.area, rec.bedrooms, rec.bathrooms, req.user?.id ?? null, req.user?.name ?? 'Visualizer Demo', SEED_IMAGES[rec.id % SEED_IMAGES.length]],
        true
      );
    }
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/search', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const id = Number(req.body.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Search ID must be an integer.' });
  try {
    const out = await runCppCli(buildPropsInput('OP', getAllPropsFromDb(), [`${tree}\tsearch\t${id}`]));
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/delete', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const id = Number(req.body.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Delete ID must be an integer.' });
  try {
    const out = await runCppCli(buildPropsInput('OP', getAllPropsFromDb(), [`${tree}\tdelete\t${id}`]));
    if (out.operation.success && req.body.persist !== false) {
      runSql('DELETE FROM properties WHERE id = ?', [id], true);
    }
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/range', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const lo = Number(req.body.lo);
  const hi = Number(req.body.hi);
  if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo > hi) {
    return res.status(400).json({ error: 'Range bounds lo and hi must be integers with lo <= hi.' });
  }
  try {
    const out = await runCppCli(buildPropsInput('OP', getAllPropsFromDb(), [`${tree}\trange\t${lo}\t${hi}`]));
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trees/:type/traversal', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const order = ['inorder', 'preorder', 'postorder', 'level'].includes(String(req.query.order))
    ? String(req.query.order)
    : 'inorder';
  try {
    const out = await runCppCli(buildPropsInput('OP', getAllPropsFromDb(), [`${tree}\ttraversal\t${order}`]));
    res.json({ order, records: out.extra, operation: out.operation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trees/:type/metrics', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json({ metrics: snapshot[tree].metrics, validation: snapshot.validation[tree] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/minmax', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  const key = Number(req.body.id ?? 0);
  try {
    const out = await runCppCli(buildPropsInput('OP', getAllPropsFromDb(), [`${tree}\tminmax\t${key}`]));
    res.json(out.extra);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/reset', async (_req, res) => {
  runSql('DELETE FROM properties');
  const admin = queryOne("SELECT id, name FROM users WHERE role = 'admin' LIMIT 1");
  const defaults = [
    [1001, 'Green Valley Villas', 'Gachibowli', 6500000, 3, 3, 1450, 'Villa', SEED_IMAGES[0]],
    [1002, 'Sunrise Residency', 'Madhapur', 4500000, 2, 2, 1100, 'Apartment', SEED_IMAGES[1]],
    [1003, 'Royal Heights', 'Secunderabad', 8500000, 3, 3, 1800, 'Apartment', SEED_IMAGES[2]],
    [1004, 'City View Suites', 'Begumpet', 5500000, 2, 2, 1200, 'Apartment', SEED_IMAGES[3]],
    [1005, 'Lake Homes Estate', 'Kondapur', 7500000, 3, 3, 1600, 'Villa', SEED_IMAGES[4]],
    [1008, 'Cyber Towers Loft', 'HITEC City', 9800000, 4, 4, 2250, 'Penthouse', SEED_IMAGES[5]],
    [1012, 'Banjara Crest', 'Banjara Hills', 14500000, 4, 5, 3100, 'Villa', SEED_IMAGES[6]],
    [1015, 'Gardenia Studio', 'Gachibowli', 3200000, 1, 1, 680, 'Studio', SEED_IMAGES[7]],
    [1020, 'Metro Park Court', 'Miyapur', 4800000, 2, 2, 1180, 'Apartment', SEED_IMAGES[8]],
    [1025, 'Oakwood Terrace', 'Jubilee Hills', 12200000, 4, 4, 2650, 'Villa', SEED_IMAGES[9]],
  ];
  for (const [id, name, loc, price, bed, bath, area, type, img] of defaults) {
    runSql(
      `INSERT INTO properties (id, name, location, city, state, price, bedrooms, bathrooms, area, type, owner_id, owner_name, image_url, status)
       VALUES (?, ?, ?, 'Hyderabad', 'Telangana', ?, ?, ?, ?, ?, ?, ?, ?, 'available')`,
      [id, name, loc, price, bed, bath, area, type, admin?.id ?? null, admin?.name ?? 'Admin', img]
    );
  }
  persistDb();
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', getAllPropsFromDb()));
    res.json({ reset: true, count: defaults.length, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// Validation & Benchmarks (SQLite-persisted)
// ============================================================================

app.get('/api/validation', async (_req, res) => {
  try {
    const data = await runCppCli(buildPropsInput('VALIDATE', getAllPropsFromDb()));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/validation/run', async (_req, res) => {
  try {
    const data = await runCppCli(buildPropsInput('VALIDATE', getAllPropsFromDb()));
    res.json({ ...data, checkedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/benchmark/run', async (req, res) => {
  const workload = ['random', 'sorted', 'reverse', 'duplicates'].includes(String(req.body.workload))
    ? String(req.body.workload)
    : 'random';
  const size = Math.max(100, Math.min(250000, Number(req.body.size) || 10000));
  const trials = Math.max(1, Math.min(5, Number(req.body.trials) || 1));
  const seed = Number.isInteger(Number(req.body.seed)) ? Number(req.body.seed) : 42;

  try {
    const payload = `BENCHMARK\n${workload}\t${size}\t${trials}\t${seed}\n`;
    const result = await runCppCli(payload, 180000);
    const id = `bm-${Date.now()}`;
    const timestamp = new Date().toISOString();
    runSql(
      `INSERT INTO benchmarks (id, workload, size, trials, seed, bst_skipped, note, results_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, workload, size, trials, seed, result.bstSkippedForSkewTime ? 1 : 0, result.note || '', JSON.stringify(result.results || []), timestamp],
      true
    );
    res.json({ id, timestamp, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/benchmark/results', (_req, res) => {
  const rows = queryAll('SELECT * FROM benchmarks ORDER BY created_at DESC LIMIT 30');
  const results = rows.map((r) => ({
    id: r.id,
    timestamp: r.created_at,
    workload: r.workload,
    size: r.size,
    trials: r.trials,
    seed: r.seed,
    bstSkippedForSkewTime: Boolean(r.bst_skipped),
    note: r.note,
    results: JSON.parse(r.results_json),
  }));
  res.json({ results });
});

app.get('/api/benchmark/results/:id', (req, res) => {
  const r = queryOne('SELECT * FROM benchmarks WHERE id = ?', [req.params.id]);
  if (!r) return res.status(404).json({ error: 'Benchmark result not found.' });
  res.json({
    id: r.id,
    timestamp: r.created_at,
    workload: r.workload,
    size: r.size,
    trials: r.trials,
    seed: r.seed,
    bstSkippedForSkewTime: Boolean(r.bst_skipped),
    note: r.note,
    results: JSON.parse(r.results_json),
  });
});

// ============================================================================
// Actual C++17 Source Code Explorer (Allow-listed read-only access)
// ============================================================================

const SOURCE_FILES = [
  {
    id: 'hpp',
    path: 'cpp-engine/include/property_index.hpp',
    title: 'Core Engine Header (BST, AVL, Red-Black)',
    group: 'cpp-engine',
    complexity: 'BST O(log n)/O(n) · AVL O(log n) · RB O(log n)',
    summary: 'Complete custom C++17 implementations of BST (iterative), AVLTree (LL/RR/LR/RL), and RBTree (CLRS NIL sentinel + insert/delete fix-ups) with validators and JSON serializers.',
    functions: ['BST::insertWithTrace', 'BST::eraseWithTrace', 'BST::rangeQuery', 'AVLTree::rotateLeft', 'AVLTree::rotateRight', 'AVLTree::rebalance', 'RBTree::insertFix', 'RBTree::deleteFix', 'validate'],
  },
  {
    id: 'cli',
    path: 'cpp-engine/src/json_engine.cpp',
    title: 'JSON CLI & Benchmark Engine',
    group: 'cpp-engine',
    complexity: 'Benchmark O(n log n) balanced',
    summary: 'Reads SNAPSHOT, OP, VALIDATE, and BENCHMARK commands via stdin and emits strictly valid JSON to stdout using std::chrono::steady_clock.',
    functions: ['runSingleBenchmark', 'parsePropLine', 'validationToJson', 'opResultToJson', 'main'],
  },
  {
    id: 'main',
    path: 'cpp-engine/src/main.cpp',
    title: 'Standalone Demo Executable',
    group: 'cpp-engine',
    complexity: 'O(n log n)',
    summary: 'Minimal command-line demo comparing BST, AVL, and Red-Black heights, inorder/level-order traversals, range query, and delete.',
    functions: ['main'],
  },
  {
    id: 'tests',
    path: 'cpp-engine/tests/full_tests.cpp',
    title: 'Automated Tests & 200k Stress Test',
    group: 'cpp-engine',
    complexity: '938 assertions · N = 200,000',
    summary: 'Covers edge cases, leaf/1-child/2-child/root deletes, AVL LL/RR/LR/RL rotations, randomized differential testing, and 200,000 unique keys.',
    functions: ['testEdgeCasesAndOps', 'testAVLRotations', 'testDifferentialRandomized', 'test200kUniqueKeys'],
  },
  {
    id: 'm1',
    path: 'cpp-contributions/01_BST.cpp',
    title: 'Member 1 — Custom BST',
    group: 'cpp-contributions',
    complexity: 'Avg O(log n) · Worst O(n)',
    summary: 'Iterative stack-safe Binary Search Tree implementing ITree.',
    functions: ['insert', 'search', 'erase', 'height', 'rangeQuery', 'validate'],
  },
  {
    id: 'm2',
    path: 'cpp-contributions/02_AVL.cpp',
    title: 'Member 2 — Custom AVL Tree',
    group: 'cpp-contributions',
    complexity: 'Guaranteed O(log n)',
    summary: 'Height-balanced BST with LL, RR, LR, RL rotations and AVL validator.',
    functions: ['rotateLeft', 'rotateRight', 'rebalance', 'insert', 'erase', 'validate'],
  },
  {
    id: 'm3',
    path: 'cpp-contributions/03_RedBlack.cpp',
    title: 'Member 3 — Custom Red-Black Tree',
    group: 'cpp-contributions',
    complexity: 'Guaranteed O(log n)',
    summary: 'CLRS Red-Black Tree with shared black NIL sentinel, insert/delete fix-ups.',
    functions: ['leftRotate', 'rightRotate', 'fixInsert', 'fixDelete', 'validate'],
  },
  {
    id: 'm4',
    path: 'cpp-contributions/04_TreeOperations.cpp',
    title: 'Member 4 — Integrated Operations',
    group: 'cpp-contributions',
    complexity: 'Traversals O(n) · Range O(h + k)',
    summary: 'Connects traversals, min/max, pred/succ, and range queries across all three ITree instances.',
    functions: ['printOrderedIds', 'inspectOneTree', 'runCommonOperationsDemo'],
  },
  {
    id: 'm5',
    path: 'cpp-contributions/05_ValidationBenchmark.cpp',
    title: 'Member 5 — Validation & Benchmark',
    group: 'cpp-contributions',
    complexity: 'Validation O(n) · N = 200,000',
    summary: 'Workload generators, differential testing vs sorted vector, and 200k stress benchmark.',
    functions: ['makeWorkload', 'runDifferentialTest', 'benchmarkOne', 'main'],
  },
];

app.get('/api/source/files', (_req, res) => {
  res.json({
    files: SOURCE_FILES.map((f) => ({
      ...f,
      available: fs.existsSync(path.join(rootDir, f.path)),
    })),
  });
});

app.get('/api/source/file', (req, res) => {
  const id = String(req.query.id || '');
  const meta = SOURCE_FILES.find((f) => f.id === id);
  if (!meta) return res.status(404).json({ error: 'Source file not found in allow-list.' });
  const abs = path.join(rootDir, meta.path);
  if (!fs.existsSync(abs)) return res.status(404).json({ error: `Source file missing on disk: ${meta.path}` });
  const content = fs.readFileSync(abs, 'utf8');
  res.json({ ...meta, lines: content.split('\n').length, content });
});

// Serve built frontend in production (Render single-service Docker deploy)
const frontendDist = path.join(rootDir, 'frontend/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 5000;
app.listen(port, '0.0.0.0', () => {
  console.log(`PropertyIndex Pro API v2 running on http://0.0.0.0:${port}`);
  console.log(`Database: ${getDbPath()} | C++ CLI: ${cliExe}`);
});
