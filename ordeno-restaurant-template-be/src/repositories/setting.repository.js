const db = require('../config/db');

class SettingRepository {
  /**
   * Chuyển đổi giá trị string từ database sang kiểu dữ liệu JS tương ứng
   */
  castValue(val, key = '') {
    if (val === null || val === undefined) return null;
    if (val === 'true') return true;
    if (val === 'false') return false;

    // Hotline, số điện thoại, thời gian hoặc chuỗi có số 0 ở đầu (09...) luôn giữ nguyên chuỗi
    if (
      key === 'hotline' ||
      key === 'phone' ||
      key === 'opening_time' ||
      key === 'closing_time' ||
      (typeof val === 'string' && val.length > 1 && val.startsWith('0') && !val.startsWith('0.'))
    ) {
      return String(val);
    }

    // Kiểm tra số nguyên hoặc số thực
    if (/^-?\d+$/.test(val)) {
      return parseInt(val, 10);
    }
    if (/^-?\d+\.\d+$/.test(val)) {
      return parseFloat(val);
    }

    return val;
  }

  /**
   * Lấy tất cả rows trong bảng settings
   */
  getAllRows() {
    return db.prepare('SELECT id, key, value, group_name, description, updated_at FROM settings ORDER BY id ASC').all();
  }

  /**
   * Lấy row theo ID
   */
  getById(id) {
    return db.prepare('SELECT id, key, value, group_name, description, updated_at FROM settings WHERE id = ?').get(id);
  }

  /**
   * Lấy row theo Key
   */
  getByKey(key) {
    return db.prepare('SELECT id, key, value, group_name, description, updated_at FROM settings WHERE key = ?').get(key);
  }

  /**
   * Lấy tất cả settings dạng object { [key]: typedValue }
   */
  getAllAsObject() {
    const rows = this.getAllRows();
    const result = {};
    for (const r of rows) {
      result[r.key] = this.castValue(r.value, r.key);
    }
    return result;
  }

  /**
   * Lấy các settings theo group_name dưới dạng Object { [key]: castValue(value) }
   */
  getByGroup(groupName) {
    const rows = db.prepare('SELECT key, value FROM settings WHERE group_name = ?').all(groupName);
    const result = {};
    for (const r of rows) {
      result[r.key] = this.castValue(r.value, r.key);
    }
    return result;
  }

  /**
   * Lấy chỉ các settings thuộc group 'general' cho Client
   */
  getGeneralSettings() {
    return this.getByGroup('general');
  }

  /**
   * Lấy các settings công khai phục vụ khách hàng (trả về trực tiếp dữ liệu từ Database, không fallback)
   */
  getPublicSettings() {
    return this.getAllAsObject();
  }

  /**
   * Thêm mới 1 setting đơn lẻ
   */
  create({ key, value, group_name = 'general', description = null }) {
    const stmt = db.prepare(`
      INSERT INTO settings (key, value, group_name, description, created_at, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `);
    const info = stmt.run(key, String(value), group_name, description);
    return this.getById(info.lastInsertRowid);
  }

  /**
   * Sửa 1 setting theo ID
   */
  updateById(id, { value, group_name, description }) {
    const current = this.getById(id);
    if (!current) return null;

    const newGroup = group_name !== undefined ? group_name : current.group_name;
    const newDesc = description !== undefined ? description : current.description;
    const newVal = value !== undefined ? String(value) : current.value;

    db.prepare(`
      UPDATE settings
      SET value = ?, group_name = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newVal, newGroup, newDesc, id);

    return this.getById(id);
  }

  /**
   * Xóa 1 setting theo ID
   */
  deleteById(id) {
    const info = db.prepare('DELETE FROM settings WHERE id = ?').run(id);
    return info.changes > 0;
  }

  /**
   * Cập nhật nhiều cặp key-value trong 1 transaction an toàn
   * @param {Object} data - { key: value }
   */
  upsertMany(data) {
    const upsertStmt = db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `);

    const transaction = db.transaction((entries) => {
      for (const [key, value] of entries) {
        let valStr = '';
        if (value === null || value === undefined) {
          valStr = '';
        } else if (typeof value === 'boolean' || typeof value === 'number') {
          valStr = String(value);
        } else if (typeof value === 'object') {
          valStr = JSON.stringify(value);
        } else {
          valStr = String(value);
        }

        upsertStmt.run(key, valStr);
      }
    });

    transaction(Object.entries(data));
    return this.getAllAsObject();
  }
}

module.exports = new SettingRepository();
