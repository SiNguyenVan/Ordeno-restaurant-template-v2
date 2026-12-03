const db = require('../config/db');
const {
  PRODUCT_STATUS,
  PRODUCT_TOGGLE_FIELDS,
  FILTER_ALL,
} = require('../constants/enums');

class ProductRepository {
  findAll({
    category_id,
    category_slug,
    is_featured,
    is_combo,
    search,
    sort_by,
    page = 1,
    limit = 12,
    random,
  } = {}) {
    let whereClause = `
      WHERE p.is_available = 1 AND p.is_deleted = 0 AND c.is_deleted = 0 
    `;
    const params = [];

    if (category_id) {
      whereClause += ` AND p.category_id = ?`;
      params.push(category_id);
    }

    if (category_slug && category_slug !== 'all') {
      whereClause += ` AND c.slug = ?`;
      params.push(category_slug);
    }

    if (is_featured !== undefined) {
      whereClause += ` AND p.is_featured = ?`;
      params.push(Number(is_featured));
    }

    if (is_combo !== undefined) {
      whereClause += ` AND p.is_combo = ?`;
      params.push(Number(is_combo));
    }

    if (search && String(search).trim()) {
      whereClause += ` AND p.name LIKE ?`;
      params.push(`%${String(search).trim()}%`);
    }

    // Đếm tổng số bản ghi thỏa điều kiện
    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
    `;
    const countResult = db.prepare(countQuery).get(...params);
    const total = countResult ? countResult.total : 0;

    // Lấy dữ liệu sản phẩm theo phân trang
    let query = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
    `;

    if (random) {
      query += ` ORDER BY RANDOM()`;
    } else if (sort_by === 'price-asc') {
      query += ` ORDER BY p.price ASC, p.id ASC`;
    } else if (sort_by === 'price-desc') {
      query += ` ORDER BY p.price DESC, p.id ASC`;
    } else {
      query += ` ORDER BY p.is_featured DESC, p.id ASC`;
    }

    const queryParams = [...params];
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 12);
    const offset = (pageNum - 1) * limitNum;

    query += ` LIMIT ? OFFSET ?`;
    queryParams.push(limitNum, offset);

    const items = db.prepare(query).all(...queryParams);

    return {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  findRandom(limit = 8) {
    const query = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_available = 1 AND p.is_deleted = 0 AND (c.is_deleted = 0 OR c.is_deleted IS NULL)
      ORDER BY RANDOM()
      LIMIT ?
    `;
    return db.prepare(query).all(Number(limit));
  }

  findById(id) {
    return db.prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.is_deleted = 0
    `).get(id);
  }

  findModifierGroupsByProductId(productId) {
    return db.prepare(`
      SELECT g.id, g.name, g.description, g.min_selection, g.max_selection, g.is_required
      FROM modifier_groups g
      JOIN product_modifier_groups pmg ON pmg.group_id = g.id
      WHERE pmg.product_id = ? AND g.is_deleted = 0
    `).all(productId);
  }

  findModifierOptionsByGroupId(groupId) {
    return db.prepare(`
      SELECT id, name, price_modifier, is_default, is_available
      FROM modifier_options
      WHERE group_id = ? AND is_available = 1 AND is_deleted = 0
      ORDER BY id ASC
    `).all(groupId);
  }

  findComboItemsByProductId(productId) {
    return db.prepare(`
      SELECT id, item_name, quantity
      FROM combo_items
      WHERE combo_product_id = ?
    `).all(productId);
  }

  softDelete(id) {
    return db.prepare(`
      UPDATE products
      SET is_deleted = 1
      WHERE id = ? AND is_deleted = 0
    `).run(id);
  }

  findAllForAdmin({
    search = '',
    category_id,
    is_available,
    sort_by = 'newest',
    page = 1,
    limit = 10,
  } = {}) {
    let whereClause = `WHERE p.is_deleted = 0`;
    const params = [];

    if (category_id && category_id !== FILTER_ALL && category_id !== 'all') {
      whereClause += ` AND p.category_id = ?`;
      params.push(Number(category_id));
    }

    if (is_available !== undefined && is_available !== '' && is_available !== FILTER_ALL) {
      const avail =
        is_available === '1' || is_available === 'true' || is_available === true
          ? PRODUCT_STATUS.AVAILABLE
          : PRODUCT_STATUS.UNAVAILABLE;
      whereClause += ` AND p.is_available = ?`;
      params.push(avail);
    }

    if (search && String(search).trim()) {
      whereClause += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
      const kw = `%${String(search).trim()}%`;
      params.push(kw, kw);
    }

    // Count query
    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
    `;
    const countResult = db.prepare(countQuery).get(...params);
    const total = countResult ? countResult.total : 0;

    // Sort query
    let orderClause = `ORDER BY p.id DESC`;
    if (sort_by === 'price-asc') {
      orderClause = `ORDER BY p.price ASC, p.id DESC`;
    } else if (sort_by === 'price-desc') {
      orderClause = `ORDER BY p.price DESC, p.id DESC`;
    } else if (sort_by === 'name-asc') {
      orderClause = `ORDER BY p.name ASC`;
    } else if (sort_by === 'name-desc') {
      orderClause = `ORDER BY p.name DESC`;
    } else if (sort_by === 'featured') {
      orderClause = `ORDER BY p.is_featured DESC, p.id DESC`;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const dataQuery = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `;

    const items = db.prepare(dataQuery).all(...params, limitNum, offset);

    return {
      items: items.map((item) => ({
        ...item,
        is_available: Boolean(item.is_available),
        is_featured: Boolean(item.is_featured),
        is_combo: Boolean(item.is_combo),
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  findBySlug(slug, excludeId = null) {
    if (excludeId) {
      return db
        .prepare(`SELECT * FROM products WHERE slug = ? AND id != ? AND is_deleted = 0`)
        .get(slug, excludeId);
    }
    return db.prepare(`SELECT * FROM products WHERE slug = ? AND is_deleted = 0`).get(slug);
  }

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO products (
        category_id, name, slug, description, price, original_price,
        image_url, is_combo, is_featured, is_available, prep_time_minutes
      ) VALUES (
        @category_id, @name, @slug, @description, @price, @original_price,
        @image_url, @is_combo, @is_featured, @is_available, @prep_time_minutes
      )
    `);

    const info = stmt.run({
      category_id: data.category_id,
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      price: data.price,
      original_price: data.original_price || null,
      image_url: data.image_url || null,
      is_combo: data.is_combo ? 1 : 0,
      is_featured: data.is_featured ? 1 : 0,
      is_available: data.is_available !== false ? 1 : 0,
      prep_time_minutes: data.prep_time_minutes || 15,
    });

    return this.findById(info.lastInsertRowid);
  }

  update(id, data) {
    const existing = this.findById(id);
    if (!existing) return null;

    const updated = {
      category_id: data.category_id !== undefined ? data.category_id : existing.category_id,
      name: data.name !== undefined ? data.name : existing.name,
      slug: data.slug !== undefined ? data.slug : existing.slug,
      description: data.description !== undefined ? data.description : existing.description,
      price: data.price !== undefined ? data.price : existing.price,
      original_price:
        data.original_price !== undefined ? data.original_price : existing.original_price,
      image_url: data.image_url !== undefined ? data.image_url : existing.image_url,
      is_combo: data.is_combo !== undefined ? (data.is_combo ? 1 : 0) : existing.is_combo,
      is_featured:
        data.is_featured !== undefined ? (data.is_featured ? 1 : 0) : existing.is_featured,
      is_available:
        data.is_available !== undefined ? (data.is_available ? 1 : 0) : existing.is_available,
      prep_time_minutes:
        data.prep_time_minutes !== undefined ? data.prep_time_minutes : existing.prep_time_minutes,
      id,
    };

    const stmt = db.prepare(`
      UPDATE products
      SET
        category_id = @category_id,
        name = @name,
        slug = @slug,
        description = @description,
        price = @price,
        original_price = @original_price,
        image_url = @image_url,
        is_combo = @is_combo,
        is_featured = @is_featured,
        is_available = @is_available,
        prep_time_minutes = @prep_time_minutes
      WHERE id = @id AND is_deleted = 0
    `);

    stmt.run(updated);
    return this.findById(id);
  }

  toggleField(id, field) {
    if (!PRODUCT_TOGGLE_FIELDS.includes(field)) {
      throw new Error('Nieprawidłowe pole do przełączenia.');
    }
    const stmt = db.prepare(`
      UPDATE products
      SET ${field} = CASE WHEN ${field} = 1 THEN 0 ELSE 1 END
      WHERE id = ? AND is_deleted = 0
    `);
    const result = stmt.run(id);
    if (result.changes === 0) return null;
    return this.findById(id);
  }
}

module.exports = new ProductRepository();
