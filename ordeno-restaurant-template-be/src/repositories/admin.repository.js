const db = require('../config/db');
const { ORDER_STATUS, FILTER_ALL } = require('../constants/enums');

class AdminRepository {
  getTimeCondition(timeframe) {
    if (timeframe === '7d') {
      return "created_at >= datetime('now', '-7 days')";
    }
    if (timeframe === '30d') {
      return "created_at >= datetime('now', '-30 days')";
    }
    // Mặc định 'today'
    return "date(created_at) = date('now')";
  }

  getPreviousTimeCondition(timeframe) {
    if (timeframe === '7d') {
      return "created_at >= datetime('now', '-14 days') AND created_at < datetime('now', '-7 days')";
    }
    if (timeframe === '30d') {
      return "created_at >= datetime('now', '-60 days') AND created_at < datetime('now', '-30 days')";
    }
    // Mặc định hôm qua
    return "date(created_at) = date('now', '-1 day')";
  }

  getStats(timeframe = 'today') {
    const timeCond = this.getTimeCondition(timeframe);
    const sql = `
      SELECT 
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE 0 END), 0) AS total_revenue,
        COALESCE(AVG(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE NULL END), 0) AS aov,
        SUM(CASE WHEN order_status = '${ORDER_STATUS.COMPLETED}' THEN 1 ELSE 0 END) AS completed_orders,
        SUM(CASE WHEN order_status IN ('${ORDER_STATUS.PENDING}', '${ORDER_STATUS.CONFIRM}') THEN 1 ELSE 0 END) AS active_orders,
        SUM(CASE WHEN order_status = '${ORDER_STATUS.FAILED}' THEN 1 ELSE 0 END) AS cancelled_orders
      FROM orders
      WHERE is_deleted = 0 AND ${timeCond}
    `;
    return db.prepare(sql).get();
  }

  getPreviousStats(timeframe = 'today') {
    const prevTimeCond = this.getPreviousTimeCondition(timeframe);
    const sql = `
      SELECT 
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE 0 END), 0) AS total_revenue,
        COALESCE(AVG(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE NULL END), 0) AS aov
      FROM orders
      WHERE is_deleted = 0 AND ${prevTimeCond}
    `;
    return db.prepare(sql).get();
  }

  getHourlyChartToday() {
    const sql = `
      SELECT 
        strftime('%H', created_at) AS hour_str,
        COALESCE(SUM(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE 0 END), 0) AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE is_deleted = 0 AND date(created_at) = date('now')
      GROUP BY hour_str
      ORDER BY hour_str ASC
    `;
    return db.prepare(sql).all();
  }

  getDailyChart7Days() {
    const sql = `
      SELECT 
        date(created_at) AS order_date,
        strftime('%w', created_at) AS day_of_week,
        COALESCE(SUM(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE 0 END), 0) AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE is_deleted = 0 AND created_at >= datetime('now', '-7 days')
      GROUP BY order_date
      ORDER BY order_date ASC
    `;
    return db.prepare(sql).all();
  }

  getWeeklyChart30Days() {
    const sql = `
      SELECT 
        date(created_at) AS order_date,
        COALESCE(SUM(CASE WHEN order_status != '${ORDER_STATUS.FAILED}' THEN total_amount ELSE 0 END), 0) AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE is_deleted = 0 AND created_at >= datetime('now', '-30 days')
      GROUP BY order_date
      ORDER BY order_date ASC
    `;
    return db.prepare(sql).all();
  }

  getStatusBreakdown(timeframe = 'today') {
    const timeCond = this.getTimeCondition(timeframe);
    const sql = `
      SELECT order_status, COUNT(*) AS count
      FROM orders
      WHERE is_deleted = 0 AND ${timeCond}
      GROUP BY order_status
    `;
    return db.prepare(sql).all();
  }

  getRecentOrders(limit = 10) {
    const sql = `
      SELECT 
        o.id,
        o.order_code,
        o.customer_name,
        o.customer_phone,
        o.delivery_address,
        o.payment_method,
        o.payment_status,
        o.order_status,
        o.subtotal,
        o.shipping_fee,
        o.discount_amount,
        o.total_amount,
        o.voucher_code,
        o.note,
        o.created_at,
        COUNT(oi.id) AS total_items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.is_deleted = 0
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT ?
    `;
    return db.prepare(sql).all(limit);
  }

  getTopSellingDishes(limit = 5) {
    const sql = `
      SELECT 
        p.id,
        p.name,
        p.price,
        p.original_price,
        p.image_url,
        c.name AS category_name,
        COALESCE(SUM(oi.quantity), 0) AS total_quantity_sold,
        COALESCE(SUM(oi.total_price), 0) AS total_revenue_generated
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.is_deleted = 0 AND o.order_status != '${ORDER_STATUS.FAILED}'
      GROUP BY p.id
      ORDER BY total_quantity_sold DESC
      LIMIT ?
    `;
    return db.prepare(sql).all(limit);
  }

  getAllOrdersWithItems() {
    const ordersSql = `
      SELECT *
      FROM orders
      WHERE is_deleted = 0
      ORDER BY created_at DESC
    `;
    const orders = db.prepare(ordersSql).all();

    const itemsStmt = db.prepare(`
      SELECT * FROM order_items WHERE order_id = ?
    `);

    return orders.map((o) => ({
      ...o,
      items: itemsStmt.all(o.id),
    }));
  }

  getOrdersPaginated({
    page = 1,
    limit = 10,
    order_status = FILTER_ALL,
    payment_status = FILTER_ALL,
    payment_method,
    search = '',
    sort_by = 'newest',
  } = {}) {
    let whereClause = `WHERE o.is_deleted = 0`;
    const params = [];

    if (order_status && order_status !== FILTER_ALL) {
      whereClause += ` AND o.order_status = ?`;
      params.push(order_status);
    }

    if (payment_status && payment_status !== FILTER_ALL) {
      whereClause += ` AND o.payment_status = ?`;
      params.push(payment_status);
    }

    if (payment_method && payment_method !== FILTER_ALL) {
      whereClause += ` AND o.payment_method = ?`;
      params.push(payment_method);
    }

    if (search && String(search).trim()) {
      whereClause += ` AND (o.order_code LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)`;
      const kw = `%${String(search).trim()}%`;
      params.push(kw, kw, kw);
    }

    // Đếm tổng số đơn thỏa mãn
    const countSql = `SELECT COUNT(*) as total FROM orders o ${whereClause}`;
    const countResult = db.prepare(countSql).get(...params);
    const total = countResult ? countResult.total : 0;

    // Sắp xếp
    let orderClause = `ORDER BY o.created_at DESC, o.id DESC`;
    if (sort_by === 'oldest') {
      orderClause = `ORDER BY o.created_at ASC, o.id ASC`;
    } else if (sort_by === 'total-desc') {
      orderClause = `ORDER BY o.total_amount DESC, o.id DESC`;
    } else if (sort_by === 'total-asc') {
      orderClause = `ORDER BY o.total_amount ASC, o.id ASC`;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(50, Number(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    const dataSql = `
      SELECT o.*
      FROM orders o
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `;

    const orders = db.prepare(dataSql).all(...params, limitNum, offset);
    const itemsStmt = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`);

    const items = orders.map((o) => {
      const orderItems = itemsStmt.all(o.id);
      const itemsCount = orderItems.reduce((acc, it) => acc + (it.quantity || 1), 0);
      const itemsSummary = orderItems
        .map((it) => `${it.quantity}x ${it.product_name}`)
        .join(', ');

      return {
        ...o,
        items: orderItems,
        items_count: itemsCount,
        items_summary: itemsSummary,
      };
    });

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

  getOrderByIdWithItems(orderId) {
    const order = db.prepare(`SELECT * FROM orders WHERE id = ? AND is_deleted = 0`).get(orderId);
    if (!order) return null;

    const items = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`).all(orderId);
    return {
      ...order,
      items,
    };
  }

  updateOrderStatus(orderId, status, note) {
    const sql = `
      UPDATE orders
      SET order_status = ?, note = COALESCE(?, note), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    return db.prepare(sql).run(status, note, orderId);
  }

  updatePaymentStatus(orderId, paymentStatus) {
    const sql = `
      UPDATE orders
      SET payment_status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    return db.prepare(sql).run(paymentStatus, orderId);
  }
}

module.exports = new AdminRepository();
