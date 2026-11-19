const db = require('../config/db');

class CategoryRepository {
  findAllActive() {
    return db.prepare(`
      SELECT id, name, slug, description, image_url, display_order, is_active
      FROM categories
      WHERE is_active = 1 AND is_deleted = 0
      ORDER BY display_order ASC
    `).all();
  }

  findAllForAdmin() {
    const query = `
      SELECT 
        c.id, c.name, c.slug, c.description, c.image_url, c.display_order, c.is_active, c.created_at,
        COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_deleted = 0
      WHERE c.is_deleted = 0
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.id ASC
    `;
    const rows = db.prepare(query).all();
    return rows.map((r) => ({
      ...r,
      is_active: Boolean(r.is_active),
      product_count: Number(r.product_count) || 0,
    }));
  }

  findById(id) {
    const row = db.prepare(`
      SELECT id, name, slug, description, image_url, display_order, is_active
      FROM categories
      WHERE id = ? AND is_deleted = 0
    `).get(id);

    if (!row) return null;
    return {
      ...row,
      is_active: Boolean(row.is_active),
    };
  }

  findBySlug(slug, excludeId = null) {
    if (excludeId) {
      return db
        .prepare(`SELECT * FROM categories WHERE slug = ? AND id != ? AND is_deleted = 0`)
        .get(slug, excludeId);
    }
    return db.prepare(`SELECT * FROM categories WHERE slug = ? AND is_deleted = 0`).get(slug);
  }

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO categories (name, slug, description, image_url, display_order, is_active)
      VALUES (@name, @slug, @description, @image_url, @display_order, @is_active)
    `);
    const info = stmt.run({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      image_url: data.image_url || null,
      display_order: data.display_order || 0,
      is_active: data.is_active !== false ? 1 : 0,
    });
    return this.findById(info.lastInsertRowid);
  }

  update(id, data) {
    const existing = this.findById(id);
    if (!existing) return null;

    const updated = {
      name: data.name !== undefined ? data.name : existing.name,
      slug: data.slug !== undefined ? data.slug : existing.slug,
      description: data.description !== undefined ? data.description : existing.description,
      image_url: data.image_url !== undefined ? data.image_url : existing.image_url,
      display_order: data.display_order !== undefined ? data.display_order : existing.display_order,
      is_active:
        data.is_active !== undefined
          ? data.is_active
            ? 1
            : 0
          : existing.is_active
            ? 1
            : 0,
      id,
    };

    const stmt = db.prepare(`
      UPDATE categories
      SET
        name = @name,
        slug = @slug,
        description = @description,
        image_url = @image_url,
        display_order = @display_order,
        is_active = @is_active
      WHERE id = @id AND is_deleted = 0
    `);
    stmt.run(updated);
    return this.findById(id);
  }

  toggleActive(id) {
    const stmt = db.prepare(`
      UPDATE categories
      SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END
      WHERE id = ? AND is_deleted = 0
    `);
    const result = stmt.run(id);
    if (result.changes === 0) return null;
    return this.findById(id);
  }

  softDelete(id) {
    return db.prepare(`
      UPDATE categories
      SET is_deleted = 1
      WHERE id = ? AND is_deleted = 0
    `).run(id);
  }
}

module.exports = new CategoryRepository();
