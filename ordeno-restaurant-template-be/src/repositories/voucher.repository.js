const db = require('../config/db');

class VoucherRepository {
  findAllActive() {
    return db.prepare(`
      SELECT id, code, title, description, discount_type, discount_value,
             min_order_amount, max_discount_amount
      FROM vouchers
      WHERE is_active = 1 AND is_deleted = 0
    `).all();
  }

  findAllForAdmin() {
    const rows = db.prepare(`
      SELECT id, code, title, description, discount_type, discount_value,
             min_order_amount, max_discount_amount, start_date, end_date,
             usage_limit, used_count, is_active, created_at
      FROM vouchers
      WHERE is_deleted = 0
      ORDER BY id DESC
    `).all();

    return rows.map((r) => ({
      ...r,
      is_active: Boolean(r.is_active),
    }));
  }

  findById(id) {
    const row = db.prepare(`
      SELECT * FROM vouchers WHERE id = ? AND is_deleted = 0
    `).get(id);
    if (!row) return null;
    return {
      ...row,
      is_active: Boolean(row.is_active),
    };
  }

  findByCode(code) {
    return db.prepare(`
      SELECT *
      FROM vouchers
      WHERE code = ? AND is_active = 1 AND is_deleted = 0
    `).get(code);
  }

  findByCodeExact(code, excludeId = null) {
    if (excludeId) {
      return db.prepare(`
        SELECT * FROM vouchers WHERE code = ? AND id != ? AND is_deleted = 0
      `).get(code, excludeId);
    }
    return db.prepare(`
      SELECT * FROM vouchers WHERE code = ? AND is_deleted = 0
    `).get(code);
  }

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO vouchers (
        code, title, description, discount_type, discount_value,
        min_order_amount, max_discount_amount, start_date, end_date,
        usage_limit, used_count, is_active
      ) VALUES (
        @code, @title, @description, @discount_type, @discount_value,
        @min_order_amount, @max_discount_amount, @start_date, @end_date,
        @usage_limit, 0, @is_active
      )
    `);

    const info = stmt.run({
      code: data.code.toUpperCase(),
      title: data.title,
      description: data.description || null,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      min_order_amount: data.min_order_amount || 0,
      max_discount_amount: data.max_discount_amount || null,
      start_date: data.start_date || null,
      end_date: data.end_date || null,
      usage_limit: data.usage_limit || 100,
      is_active: data.is_active !== false ? 1 : 0,
    });

    return this.findById(info.lastInsertRowid);
  }

  update(id, data) {
    const existing = this.findById(id);
    if (!existing) return null;

    const updated = {
      code: data.code !== undefined ? data.code.toUpperCase() : existing.code,
      title: data.title !== undefined ? data.title : existing.title,
      description: data.description !== undefined ? data.description : existing.description,
      discount_type: data.discount_type !== undefined ? data.discount_type : existing.discount_type,
      discount_value: data.discount_value !== undefined ? data.discount_value : existing.discount_value,
      min_order_amount: data.min_order_amount !== undefined ? data.min_order_amount : existing.min_order_amount,
      max_discount_amount: data.max_discount_amount !== undefined ? data.max_discount_amount : existing.max_discount_amount,
      start_date: data.start_date !== undefined ? data.start_date : existing.start_date,
      end_date: data.end_date !== undefined ? data.end_date : existing.end_date,
      usage_limit: data.usage_limit !== undefined ? data.usage_limit : existing.usage_limit,
      is_active: data.is_active !== undefined ? (data.is_active ? 1 : 0) : (existing.is_active ? 1 : 0),
      id,
    };

    const stmt = db.prepare(`
      UPDATE vouchers
      SET
        code = @code,
        title = @title,
        description = @description,
        discount_type = @discount_type,
        discount_value = @discount_value,
        min_order_amount = @min_order_amount,
        max_discount_amount = @max_discount_amount,
        start_date = @start_date,
        end_date = @end_date,
        usage_limit = @usage_limit,
        is_active = @is_active
      WHERE id = @id AND is_deleted = 0
    `);

    stmt.run(updated);
    return this.findById(id);
  }

  toggleActive(id) {
    const stmt = db.prepare(`
      UPDATE vouchers
      SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END
      WHERE id = ? AND is_deleted = 0
    `);
    const result = stmt.run(id);
    if (result.changes === 0) return null;
    return this.findById(id);
  }

  softDelete(id) {
    return db.prepare(`
      UPDATE vouchers
      SET is_deleted = 1
      WHERE id = ? AND is_deleted = 0
    `).run(id);
  }

  incrementUsedCount(id) {
    return db.prepare(`
      UPDATE vouchers
      SET used_count = used_count + 1
      WHERE id = ?
    `).run(id);
  }
}

module.exports = new VoucherRepository();
