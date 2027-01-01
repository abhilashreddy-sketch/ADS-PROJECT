import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const defaultDbPath = path.resolve(here, '../data/propertyindex.db');

let dbInstance = null;
let dbFilePath = defaultDbPath;

export const SEED_IMAGES = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80',
];

const DEFAULT_PROPERTIES = [
  { id: 1001, name: 'Green Valley Villas', location: 'Gachibowli', city: 'Hyderabad', state: 'Telangana', price: 6500000, bedrooms: 3, bathrooms: 3, area: 1450, type: 'Villa', furnishing: 'Semi-Furnished', status: 'available', image_url: SEED_IMAGES[0], description: 'Gated community villa near IT corridor with landscaped garden and clubhouse access.' },
  { id: 1002, name: 'Sunrise Residency', location: 'Madhapur', city: 'Hyderabad', state: 'Telangana', price: 4500000, bedrooms: 2, bathrooms: 2, area: 1100, type: 'Apartment', furnishing: 'Furnished', status: 'available', image_url: SEED_IMAGES[1], description: 'East-facing corner flat with covered parking, balcony view, and 24/7 security.' },
  { id: 1003, name: 'Royal Heights', location: 'Secunderabad', city: 'Hyderabad', state: 'Telangana', price: 8500000, bedrooms: 3, bathrooms: 3, area: 1800, type: 'Apartment', furnishing: 'Semi-Furnished', status: 'available', image_url: SEED_IMAGES[2], description: 'Premium high-rise unit overlooking parklands and minutes from the metro station.' },
  { id: 1004, name: 'City View Suites', location: 'Begumpet', city: 'Hyderabad', state: 'Telangana', price: 5500000, bedrooms: 2, bathrooms: 2, area: 1200, type: 'Apartment', furnishing: 'Unfurnished', status: 'sold', image_url: SEED_IMAGES[3], description: 'Modern 2BHK residence ideal for young professionals in central city.' },
  { id: 1005, name: 'Lake Homes Estate', location: 'Kondapur', city: 'Hyderabad', state: 'Telangana', price: 7500000, bedrooms: 3, bathrooms: 3, area: 1600, type: 'Villa', furnishing: 'Furnished', status: 'available', image_url: SEED_IMAGES[4], description: 'Peaceful lakefront home with solar roof, rainwater harvesting, and EV charger.' },
  { id: 1008, name: 'Cyber Towers Loft', location: 'HITEC City', city: 'Hyderabad', state: 'Telangana', price: 9800000, bedrooms: 4, bathrooms: 4, area: 2250, type: 'Penthouse', furnishing: 'Furnished', status: 'available', image_url: SEED_IMAGES[5], description: 'Spacious duplex loft steps away from major tech campuses and cafes.' },
  { id: 1012, name: 'Banjara Crest', location: 'Banjara Hills', city: 'Hyderabad', state: 'Telangana', price: 14500000, bedrooms: 4, bathrooms: 5, area: 3100, type: 'Villa', furnishing: 'Furnished', status: 'available', image_url: SEED_IMAGES[6], description: 'Luxury hilltop villa with private terrace, courtyard, and home theater.' },
  { id: 1015, name: 'Gardenia Studio', location: 'Gachibowli', city: 'Hyderabad', state: 'Telangana', price: 3200000, bedrooms: 1, bathrooms: 1, area: 680, type: 'Studio', furnishing: 'Furnished', status: 'available', image_url: SEED_IMAGES[7], description: 'Compact furnished studio apartment with gym, rooftop lounge, and Wi-Fi.' },
  { id: 1020, name: 'Metro Park Court', location: 'Miyapur', city: 'Hyderabad', state: 'Telangana', price: 4800000, bedrooms: 2, bathrooms: 2, area: 1180, type: 'Apartment', furnishing: 'Semi-Furnished', status: 'available', image_url: SEED_IMAGES[8], description: 'Family-friendly community directly connected to the metro line.' },
  { id: 1025, name: 'Oakwood Terrace', location: 'Jubilee Hills', city: 'Hyderabad', state: 'Telangana', price: 12200000, bedrooms: 4, bathrooms: 4, area: 2650, type: 'Villa', furnishing: 'Semi-Furnished', status: 'sold', image_url: SEED_IMAGES[9], description: 'Contemporary architecture with private courtyard and smart home automation.' },
];

export function persistDb() {
  if (!dbInstance) return;
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const data = dbInstance.export();
  fs.writeFileSync(dbFilePath, Buffer.from(data));
}

export async function initDatabase() {
  if (dbInstance) return dbInstance;
  dbFilePath = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : defaultDbPath;

  const SQL = await initSqlJs();
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run(`PRAGMA foreign_keys = ON;`);

  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      phone TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS properties (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      type TEXT NOT NULL DEFAULT 'Apartment',
      price INTEGER NOT NULL CHECK(price >= 0),
      location TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Hyderabad',
      state TEXT NOT NULL DEFAULT 'Telangana',
      area REAL NOT NULL DEFAULT 0 CHECK(area >= 0),
      bedrooms INTEGER NOT NULL DEFAULT 1 CHECK(bedrooms >= 0),
      bathrooms INTEGER NOT NULL DEFAULT 1 CHECK(bathrooms >= 0),
      furnishing TEXT NOT NULL DEFAULT 'Semi-Furnished',
      owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      owner_name TEXT DEFAULT 'PropertyIndex Admin',
      image_url TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'sold')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(location);
    CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
    CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
    CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);

    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, property_id)
    );

    CREATE TABLE IF NOT EXISTS benchmarks (
      id TEXT PRIMARY KEY,
      workload TEXT NOT NULL,
      size INTEGER NOT NULL,
      trials INTEGER NOT NULL,
      seed INTEGER NOT NULL,
      bst_skipped INTEGER NOT NULL DEFAULT 0,
      note TEXT DEFAULT '',
      results_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed default Admin account (credentials from env vars with documented local fallback)
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@propertyindex.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.ADMIN_NAME || 'PropertyIndex Admin';

  let adminId = queryOne('SELECT id FROM users WHERE email = ?', [adminEmail])?.id;
  if (!adminId) {
    const hash = bcrypt.hashSync(adminPassword, 10);
    runSql(
      'INSERT INTO users (name, email, password_hash, role, phone, bio) VALUES (?, ?, ?, ?, ?, ?)',
      [adminName, adminEmail, hash, 'admin', '+91-90000-00000', 'Platform Administrator']
    );
    adminId = queryOne('SELECT id FROM users WHERE email = ?', [adminEmail])?.id;
  }

  // Seed properties if empty (importing legacy properties.json if present)
  const countRow = queryOne('SELECT COUNT(*) AS cnt FROM properties');
  if (!countRow || countRow.cnt === 0) {
    const legacyPropsPath = path.resolve(here, '../data/properties.json');
    let seedList = DEFAULT_PROPERTIES;
    if (fs.existsSync(legacyPropsPath)) {
      try {
        const legacy = JSON.parse(fs.readFileSync(legacyPropsPath, 'utf8'));
        if (Array.isArray(legacy) && legacy.length > 0) {
          seedList = legacy.map((p, idx) => ({
            id: Number(p.id),
            name: p.name || `Property ${p.id}`,
            description: p.description || '',
            type: p.type || 'Apartment',
            price: Number(p.price) || 0,
            location: p.location || 'Hyderabad',
            city: p.city || 'Hyderabad',
            state: p.state || 'Telangana',
            area: Number(p.area) || 1200,
            bedrooms: Number(p.bedrooms) || 2,
            bathrooms: Number(p.bathrooms) || 2,
            furnishing: p.furnishing || 'Semi-Furnished',
            image_url: p.image_url || SEED_IMAGES[idx % SEED_IMAGES.length],
            status: p.status === 'sold' ? 'sold' : 'available',
          }));
        }
      } catch {
        // Fallback to DEFAULT_PROPERTIES
      }
    }

    for (const p of seedList) {
      runSql(
        `INSERT OR IGNORE INTO properties
         (id, name, description, type, price, location, city, state, area, bedrooms, bathrooms, furnishing, owner_id, owner_name, image_url, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.name,
          p.description || '',
          p.type || 'Apartment',
          p.price,
          p.location,
          p.city || 'Hyderabad',
          p.state || 'Telangana',
          p.area || 0,
          p.bedrooms || 1,
          p.bathrooms || 1,
          p.furnishing || 'Semi-Furnished',
          adminId,
          adminName,
          p.image_url || SEED_IMAGES[p.id % SEED_IMAGES.length],
          p.status === 'sold' ? 'sold' : 'available',
        ]
      );
    }
  }

  // Import existing benchmarks.json if benchmarks table is empty
  const bmCount = queryOne('SELECT COUNT(*) AS cnt FROM benchmarks');
  if (!bmCount || bmCount.cnt === 0) {
    const legacyBmPath = path.resolve(here, '../data/benchmarks.json');
    if (fs.existsSync(legacyBmPath)) {
      try {
        const list = JSON.parse(fs.readFileSync(legacyBmPath, 'utf8'));
        if (Array.isArray(list)) {
          for (const b of list) {
            runSql(
              `INSERT OR IGNORE INTO benchmarks (id, workload, size, trials, seed, bst_skipped, note, results_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                b.id || `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                b.workload || 'random',
                Number(b.size) || 0,
                Number(b.trials) || 1,
                Number(b.seed) || 42,
                b.bstSkippedForSkewTime ? 1 : 0,
                b.note || '',
                JSON.stringify(b.results || []),
                b.timestamp || new Date().toISOString(),
              ]
            );
          }
        }
      } catch {
        // Ignore invalid legacy benchmark JSON
      }
    }
  }

  // Safe idempotent column additions for commercial Buy / Rent / Commercial filtering
  try { dbInstance.run(`ALTER TABLE properties ADD COLUMN listing_type TEXT NOT NULL DEFAULT 'buy';`); } catch { /* exists */ }
  try { dbInstance.run(`ALTER TABLE properties ADD COLUMN parking INTEGER NOT NULL DEFAULT 1;`); } catch { /* exists */ }
  dbInstance.run(`CREATE INDEX IF NOT EXISTS idx_properties_listing_type ON properties(listing_type);`);

  persistDb();
  return dbInstance;
}

export function queryAll(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function runSql(sql, params = [], shouldPersist = false) {
  dbInstance.run(sql, params);
  if (shouldPersist) persistDb();
}

export function getDbPath() {
  return dbFilePath;
}
