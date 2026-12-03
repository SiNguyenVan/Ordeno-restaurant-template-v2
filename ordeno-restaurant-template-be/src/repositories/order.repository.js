const db = require('../config/db');
const { DELIVERY_METHOD, STUART_TRANSPORT_TYPE, FILTER_ALL } = require('../constants/enums');

class OrderRepository {
  findById(orderId) {
    return db.prepare(`
      SELECT o.*
      FROM orders o
      WHERE o.id = ? AND o.is_deleted = 0
    `).get(Number(orderId));
  }

  findByCode(orderCode) {
    return db.prepare(`
      SELECT o.*
      FROM orders o
      WHERE o.order_code = ? AND o.is_deleted = 0
    `).get(orderCode);
  }

  findByPayUOrderId(payuOrderId) {
    return db.prepare(`
      SELECT o.*
      FROM orders o
      WHERE o.payu_order_id = ? AND o.is_deleted = 0
    `).get(payuOrderId);
  }

  findByStuartJobId(stuartJobId) {
    return db.prepare(`
      SELECT o.*
      FROM orders o
      WHERE o.stuart_job_id = ? AND o.is_deleted = 0
    `).get(String(stuartJobId));
  }

  findItemsByOrderId(orderId) {
    return db.prepare(`
      SELECT id, product_id, product_name, unit_price, quantity, total_price, selected_modifiers_text
      FROM order_items
      WHERE order_id = ?
    `).all(orderId);
  }

  createOrderWithItems(orderData, items) {
    const transaction = db.transaction(() => {
      const orderInsert = db.prepare(`
        INSERT INTO orders (
          order_code, customer_name, customer_phone, delivery_method, transport_type, delivery_address,
          delivery_lat, delivery_long,
          note, payment_method, payment_status, order_status,
          subtotal, shipping_fee, discount_amount, total_amount,
          voucher_code, payu_order_id, is_deleted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
      `).run(
        orderData.order_code,
        orderData.customer_name,
        orderData.customer_phone,
        orderData.delivery_method || DELIVERY_METHOD.DELIVERY,
        orderData.transport_type || STUART_TRANSPORT_TYPE.BIKE,
        orderData.delivery_address ?? '',
        orderData.delivery_lat ?? null,
        orderData.delivery_long ?? null,
        orderData.note,
        orderData.payment_method,
        orderData.payment_status,
        orderData.order_status,
        orderData.subtotal,
        orderData.shipping_fee,
        orderData.discount_amount,
        orderData.total_amount,
        orderData.voucher_code,
        orderData.payu_order_id || null
      );

      const orderId = orderInsert.lastInsertRowid;

      const itemInsert = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, unit_price, quantity, total_price, selected_modifiers_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        itemInsert.run(
          orderId,
          item.product_id || null,
          item.product_name,
          item.unit_price,
          item.quantity,
          item.unit_price * item.quantity,
          item.selected_modifiers_text || ''
        );
      }

      return orderId;
    });

    return transaction();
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
      whereClause += ` AND (o.order_code LIKE ? OR o.payu_order_id LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)`;
      const kw = `%${String(search).trim()}%`;
      params.push(kw, kw, kw, kw);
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

  updatePayUOrderId(orderId, payuOrderId) {
    const sql = `
      UPDATE orders
      SET payu_order_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    return db.prepare(sql).run(payuOrderId, orderId);
  }

  updateStuartJobInfo(orderId, { stuart_job_id, stuart_delivery_id, stuart_status, stuart_tracking_url }) {
    const sql = `
      UPDATE orders
      SET stuart_job_id = COALESCE(?, stuart_job_id),
          stuart_delivery_id = COALESCE(?, stuart_delivery_id),
          stuart_status = COALESCE(?, stuart_status),
          stuart_tracking_url = COALESCE(?, stuart_tracking_url),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    return db.prepare(sql).run(
      stuart_job_id !== undefined && stuart_job_id !== null ? String(stuart_job_id) : null,
      stuart_delivery_id !== undefined && stuart_delivery_id !== null ? String(stuart_delivery_id) : null,
      stuart_status || null,
      stuart_tracking_url || null,
      orderId
    );
  }

  updateStuartTrackingByOrderId(orderId, {
    stuart_job_id,
    stuart_delivery_id,
    stuart_status,
    stuart_tracking_url,
    courier_name,
    courier_phone,
    order_status,
  }) {
    const sql = `
      UPDATE orders
      SET stuart_job_id = COALESCE(?, stuart_job_id),
          stuart_delivery_id = COALESCE(?, stuart_delivery_id),
          stuart_status = COALESCE(?, stuart_status),
          stuart_tracking_url = COALESCE(?, stuart_tracking_url),
          courier_name = COALESCE(?, courier_name),
          courier_phone = COALESCE(?, courier_phone),
          order_status = COALESCE(?, order_status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    return db.prepare(sql).run(
      stuart_job_id !== undefined && stuart_job_id !== null ? String(stuart_job_id) : null,
      stuart_delivery_id !== undefined && stuart_delivery_id !== null ? String(stuart_delivery_id) : null,
      stuart_status || null,
      stuart_tracking_url || null,
      courier_name || null,
      courier_phone || null,
      order_status || null,
      orderId
    );
  }
}

module.exports = new OrderRepository();
