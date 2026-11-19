const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const seedDatabase = require('./seed');

function ensureOrderStuartColumns() {
  const columns = db.prepare(`PRAGMA table_info(orders)`).all().map((c) => c.name);
  const migrations = [
    ['delivery_method', "TEXT DEFAULT 'delivery'"],
    ['delivery_lat', 'REAL'],
    ['delivery_long', 'REAL'],
    ['stuart_job_id', 'TEXT'],
    ['stuart_delivery_id', 'TEXT'],
    ['stuart_status', 'TEXT'],
    ['stuart_tracking_url', 'TEXT'],
    ['courier_name', 'TEXT'],
    ['courier_phone', 'TEXT'],
  ];

  for (const [col, type] of migrations) {
    if (!columns.includes(col)) {
      db.exec(`ALTER TABLE orders ADD COLUMN ${col} ${type}`);
    }
  }
}

function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  db.exec(schemaSql);
  ensureOrderStuartColumns();

  seedDatabase();
}

if (require.main === module) {
  try {
    initDatabase();
    process.exit(0);
  } catch (err) {
    process.exit(1);
  }
}

module.exports = initDatabase;
