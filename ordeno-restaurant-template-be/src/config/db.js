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

const db = new Database(dbPath);

// Bật WAL mode giúp tối ưu hiệu năng ghi/đọc đồng thời
db.pragma('journal_mode = WAL');
// Bật Foreign Key constraints
db.pragma('foreign_keys = ON');

// Tự động khởi tạo schema và seed dữ liệu nếu database chưa có bảng
const tableCheck = db.prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name='products'").get();
if (tableCheck.count === 0) {
  const schemaPath = path.join(__dirname, '../database/schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
  }
  const seedDatabase = require('../database/seed');
  seedDatabase();
} else {
  // Đảm bảo bảng orders không còn các cột thừa (delivery_ward, delivery_district, delivery_city, store_id)
  const orderCols = db.prepare("PRAGMA table_info('orders')").all().map((c) => c.name);
  const deprecatedCols = ['delivery_ward', 'delivery_district', 'delivery_city', 'store_id'];
  if (deprecatedCols.some((col) => orderCols.includes(col))) {
    db.pragma('foreign_keys = OFF');
    const migrateOrders = db.transaction(() => {
      db.exec(`
        CREATE TABLE orders_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_code TEXT UNIQUE NOT NULL,
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL,
          delivery_address TEXT NOT NULL,
          note TEXT,
          payment_method TEXT DEFAULT 'PAYU',
          payment_status TEXT DEFAULT 'PENDING',
          order_status TEXT DEFAULT 'PENDING',
          subtotal INTEGER NOT NULL,
          shipping_fee INTEGER DEFAULT 0,
          discount_amount INTEGER DEFAULT 0,
          total_amount INTEGER NOT NULL,
          voucher_code TEXT,
          is_deleted INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        INSERT INTO orders_new (
          id, order_code, customer_name, customer_phone, delivery_address,
          note, payment_method, payment_status, order_status,
          subtotal, shipping_fee, discount_amount, total_amount,
          voucher_code, is_deleted, created_at, updated_at
        )
        SELECT
          id, order_code, customer_name, customer_phone, delivery_address,
          note, payment_method, payment_status, order_status,
          subtotal, shipping_fee, discount_amount, total_amount,
          voucher_code, is_deleted, created_at, updated_at
        FROM orders;
        DROP TABLE orders;
        ALTER TABLE orders_new RENAME TO orders;
        CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
        CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
        CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
      `);
    });
    migrateOrders();
    db.pragma('foreign_keys = ON');
  }

  // Đảm bảo bảng orders có cột payu_order_id để lưu và truy vấn mã đơn PayU
  const currentOrderCols = db.prepare("PRAGMA table_info('orders')").all().map((c) => c.name);
  if (!currentOrderCols.includes('payu_order_id')) {
    db.exec(`
      ALTER TABLE orders ADD COLUMN payu_order_id TEXT;
      CREATE INDEX IF NOT EXISTS idx_orders_payu_order_id ON orders(payu_order_id);
    `);
  }
}

module.exports = db;
