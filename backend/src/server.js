import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '../..');
const dataDir = path.resolve(here, '../data');
const propsFile = path.join(dataDir, 'properties.json');
const benchmarksFile = path.join(dataDir, 'benchmarks.json');

const demoExe =
  process.env.PROPERTY_INDEX_EXE ||
  path.join(rootDir, 'cpp-engine/build-win/property_index.exe');
const cliExe =
  process.env.PROPERTY_INDEX_CLI_EXE ||
  path.join(rootDir, 'cpp-engine/build-win/property_index_cli.exe');

fs.mkdirSync(dataDir, { recursive: true });

const DEFAULT_PROPERTIES = [
  { id: 1001, name: 'Green Valley Villas', location: 'Hyderabad', price: 6500000, bedrooms: 3, bathrooms: 3, area: 1450, type: 'Villa', description: 'Gated community villa near IT corridor with landscaped garden.' },
  { id: 1002, name: 'Sunrise Residency', location: 'Hyderabad', price: 4500000, bedrooms: 2, bathrooms: 2, area: 1100, type: 'Apartment', description: 'East-facing corner flat with covered parking and clubhouse.' },
  { id: 1003, name: 'Royal Heights', location: 'Secunderabad', price: 8500000, bedrooms: 3, bathrooms: 3, area: 1800, type: 'Apartment', description: 'Premium high-rise unit overlooking parklands and metro station.' },
  { id: 1004, name: 'City View Suites', location: 'Hyderabad', price: 5500000, bedrooms: 2, bathrooms: 2, area: 1200, type: 'Apartment', description: 'Modern 2BHK residence ideal for young professionals.' },
  { id: 1005, name: 'Lake Homes Estate', location: 'Kondapur', price: 7500000, bedrooms: 3, bathrooms: 3, area: 1600, type: 'Villa', description: 'Peaceful lakefront home with solar roof and EV charger.' },
  { id: 1008, name: 'Cyber Towers Loft', location: 'HITEC City', price: 9800000, bedrooms: 4, bathrooms: 4, area: 2250, type: 'Penthouse', description: 'Spacious duplex loft steps away from major tech campuses.' },
  { id: 1012, name: 'Banjara Crest', location: 'Banjara Hills', price: 14500000, bedrooms: 4, bathrooms: 5, area: 3100, type: 'Villa', description: 'Luxury hilltop villa with private terrace and home theater.' },
  { id: 1015, name: 'Gardenia Studio', location: 'Gachibowli', price: 3200000, bedrooms: 1, bathrooms: 1, area: 680, type: 'Studio', description: 'Compact furnished studio apartment with gym access.' },
  { id: 1020, name: 'Metro Park Court', location: 'Miyapur', price: 4800000, bedrooms: 2, bathrooms: 2, area: 1180, type: 'Apartment', description: 'Family-friendly community directly connected to metro line.' },
  { id: 1025, name: 'Oakwood Terrace', location: 'Jubilee Hills', price: 12200000, bedrooms: 4, bathrooms: 4, area: 2650, type: 'Villa', description: 'Contemporary architecture with courtyard and security.' },
];

function loadJson(file, fallback) {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {
    console.error(`Failed reading ${file}:`, err.message);
  }
  return fallback;
}

function saveJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

let properties = loadJson(propsFile, null);
if (!Array.isArray(properties) || properties.length === 0) {
  properties = [...DEFAULT_PROPERTIES];
  saveJson(propsFile, properties);
}

let benchmarks = loadJson(benchmarksFile, []);
if (!Array.isArray(benchmarks)) benchmarks = [];

function sanitizeField(val) {
  return String(val ?? '').replace(/[\t\r\n]+/g, ' ').trim();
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

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });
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
  if (!body.name || !String(body.name).trim()) errors.push('Property name is required.');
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

// ============================================================================
// Health & Original C++ Demo
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PropertyIndex Pro API',
    cliAvailable: fs.existsSync(cliExe),
    demoAvailable: fs.existsSync(demoExe),
    propertyCount: properties.length,
    benchmarkCount: benchmarks.length,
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
// Property Management CRUD (synced across all 3 C++ trees)
// ============================================================================

app.get('/api/properties', (req, res) => {
  let result = [...properties];
  const { location, minPrice, maxPrice, bedrooms, sortBy, order, q } = req.query;

  if (q) {
    const needle = String(q).toLowerCase();
    result = result.filter(
      (p) =>
        String(p.id).includes(needle) ||
        p.name.toLowerCase().includes(needle) ||
        p.location.toLowerCase().includes(needle) ||
        (p.type || '').toLowerCase().includes(needle)
    );
  }
  if (location) {
    const loc = String(location).toLowerCase();
    result = result.filter((p) => p.location.toLowerCase().includes(loc));
  }
  if (minPrice !== undefined && minPrice !== '') {
    result = result.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    result = result.filter((p) => p.price <= Number(maxPrice));
  }
  if (bedrooms !== undefined && bedrooms !== '') {
    result = result.filter((p) => p.bedrooms >= Number(bedrooms));
  }

  const key = ['id', 'price', 'area', 'bedrooms', 'name'].includes(String(sortBy))
    ? String(sortBy)
    : 'id';
  const dir = String(order).toLowerCase() === 'desc' ? -1 : 1;
  result.sort((a, b) => (a[key] < b[key] ? -dir : a[key] > b[key] ? dir : 0));

  const prices = properties.map((p) => Number(p.price) || 0);
  const stats = {
    total: properties.length,
    filtered: result.length,
    avgPrice: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
  };

  res.json({ properties: result, stats });
});

app.get('/api/properties/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid property ID.' });
  try {
    const tree = normalizeTreeType(req.query.tree) || 'avl';
    const data = await runCppCli(buildPropsInput('OP', properties, [`${tree}\tsearch\t${id}`]));
    if (!data.operation.found) return res.status(404).json({ error: `Property ${id} not found.`, operation: data.operation });
    res.json({ property: data.operation.record, tree, operation: data.operation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/properties', async (req, res) => {
  const errors = validatePropertyBody(req.body, true);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  const id = Number(req.body.id);
  if (properties.some((p) => p.id === id)) {
    return res.status(409).json({ error: `Property ID ${id} already exists (duplicate rejected).` });
  }
  const rec = {
    id,
    name: sanitizeField(req.body.name),
    location: sanitizeField(req.body.location),
    price: Number(req.body.price),
    bedrooms: Number(req.body.bedrooms ?? 1),
    bathrooms: Number(req.body.bathrooms ?? 1),
    area: Number(req.body.area ?? 0),
    type: sanitizeField(req.body.type || 'Apartment'),
    description: sanitizeField(req.body.description || ''),
  };
  properties.push(rec);
  saveJson(propsFile, properties);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.status(201).json({ property: rec, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/properties/:id', async (req, res) => {
  const oldId = Number(req.params.id);
  const idx = properties.findIndex((p) => p.id === oldId);
  if (idx === -1) return res.status(404).json({ error: `Property ${oldId} not found.` });

  const newId = req.body.id !== undefined ? Number(req.body.id) : oldId;
  const errors = validatePropertyBody({ ...properties[idx], ...req.body, id: newId }, true);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  if (newId !== oldId && properties.some((p) => p.id === newId)) {
    return res.status(409).json({ error: `Target property ID ${newId} already exists.` });
  }

  // Consistency-safe update: remove old key and insert new record
  const updated = {
    id: newId,
    name: sanitizeField(req.body.name ?? properties[idx].name),
    location: sanitizeField(req.body.location ?? properties[idx].location),
    price: Number(req.body.price ?? properties[idx].price),
    bedrooms: Number(req.body.bedrooms ?? properties[idx].bedrooms),
    bathrooms: Number(req.body.bathrooms ?? properties[idx].bathrooms),
    area: Number(req.body.area ?? properties[idx].area),
    type: sanitizeField(req.body.type ?? properties[idx].type),
    description: sanitizeField(req.body.description ?? properties[idx].description),
  };
  properties.splice(idx, 1);
  properties.push(updated);
  saveJson(propsFile, properties);

  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.json({ property: updated, rekeyed: newId !== oldId, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/properties/:id', async (req, res) => {
  const id = Number(req.params.id);
  const idx = properties.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: `Property ${id} not found.` });
  const [removed] = properties.splice(idx, 1);
  saveJson(propsFile, properties);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.json({ deleted: removed, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// Tree Snapshot & Interactive Visualizer Operations (real C++ state)
// ============================================================================

app.get('/api/trees', async (_req, res) => {
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trees/:type', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type. Use bst, avl, or rb.' });
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.json({ ...snapshot[tree], validation: snapshot.validation[tree] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/:type/insert', async (req, res) => {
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\tinsert\t${id}`, propToLine(rec)]));
    if (out.operation.success && req.body.persist !== false) {
      properties.push(rec);
      saveJson(propsFile, properties);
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\tsearch\t${id}`]));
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\tdelete\t${id}`]));
    if (out.operation.success && req.body.persist !== false) {
      properties = properties.filter((p) => p.id !== id);
      saveJson(propsFile, properties);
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\trange\t${lo}\t${hi}`]));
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\ttraversal\t${order}`]));
    res.json({ order, records: out.extra, operation: out.operation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trees/:type/metrics', async (req, res) => {
  const tree = normalizeTreeType(req.params.type);
  if (!tree) return res.status(400).json({ error: 'Invalid tree type.' });
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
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
    const out = await runCppCli(buildPropsInput('OP', properties, [`${tree}\tminmax\t${key}`]));
    res.json(out.extra);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trees/reset', async (_req, res) => {
  properties = [...DEFAULT_PROPERTIES];
  saveJson(propsFile, properties);
  try {
    const snapshot = await runCppCli(buildPropsInput('SNAPSHOT', properties));
    res.json({ reset: true, count: properties.length, snapshot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// Validation Endpoints
// ============================================================================

app.get('/api/validation', async (_req, res) => {
  try {
    const data = await runCppCli(buildPropsInput('VALIDATE', properties));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/validation/run', async (_req, res) => {
  try {
    const data = await runCppCli(buildPropsInput('VALIDATE', properties));
    res.json({ ...data, checkedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// Benchmark Laboratory Endpoints (Real C++ std::chrono::steady_clock)
// ============================================================================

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
    const entry = {
      id: `bm-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...result,
    };
    benchmarks.unshift(entry);
    benchmarks = benchmarks.slice(0, 30);
    saveJson(benchmarksFile, benchmarks);
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/benchmark/results', (_req, res) => {
  res.json({ results: benchmarks });
});

app.get('/api/benchmark/results/:id', (req, res) => {
  const found = benchmarks.find((b) => b.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Benchmark result not found.' });
  res.json(found);
});

// Serve built frontend in production (e.g., Render single-service Docker deploy)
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
  console.log(`PropertyIndex Pro API running on http://0.0.0.0:${port}`);
  console.log(`Using C++ CLI engine: ${cliExe}`);
});
