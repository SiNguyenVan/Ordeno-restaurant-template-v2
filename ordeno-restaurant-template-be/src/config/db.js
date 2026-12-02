const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const dbPath = process.env.DB_FILE && path.isAbsolute(process.env.DB_FILE)
  ? process.env.DB_FILE
  : path.resolve(__dirname, '../../', process.env.DB_FILE || 'data/restaurant.db');

// Đảm bảo thư mục chứa database tồn tại
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Mặc định reset & chạy lại schema + seed mỗi khi redeploy/khởi động server.
// Đặt RESET_DB_ON_START=false trong biến môi trường nếu muốn giữ dữ liệu cũ.
const shouldResetOnStart = process.env.RESET_DB_ON_START !== 'false';

if (shouldResetOnStart) {
  for (const suffix of ['', '-wal', '-shm']) {
    const targetFile = `${dbPath}${suffix}`;
    if (fs.existsSync(targetFile)) {
      fs.unlinkSync(targetFile);
    }
  }
  console.log(`[DB] Resetting database on startup: ${dbPath}`);
}

const db = new Database(dbPath);

// Bật WAL mode giúp tối ưu hiệu năng ghi/đọc đồng thời
db.pragma('journal_mode = WAL');
// Bật Foreign Key constraints
db.pragma('foreign_keys = ON');

// Export trước khi require seed.js để tránh circular dependency
module.exports = db;

// Tự động khởi tạo schema và seed dữ liệu nếu database mới/vừa reset
const tableCheck = db
  .prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name='products'")
  .get();

if (tableCheck.count === 0) {
  const schemaPath = path.join(__dirname, '../database/schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
  }
  const seedDatabase = require('../database/seed');
  seedDatabase();
  console.log('[DB] Schema initialized and seed data loaded.');
}
