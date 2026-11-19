const db = require('../config/db');

class StoreRepository {
  findAllActive() {
    return db.prepare(`
      SELECT id, name, phone, address, ward, district, city, opening_time, closing_time
      FROM stores
      WHERE is_active = 1 AND is_deleted = 0
      ORDER BY id ASC
    `).all();
  }

  findById(id) {
    return db.prepare(`
      SELECT *
      FROM stores
      WHERE id = ? AND is_deleted = 0
    `).get(id);
  }
}

module.exports = new StoreRepository();
