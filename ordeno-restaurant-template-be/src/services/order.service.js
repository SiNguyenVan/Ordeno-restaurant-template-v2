const db = require('../config/db');
const productRepository = require('../repositories/product.repository');
const orderRepository = require('../repositories/order.repository');
const voucherService = require('./voucher.service');
const payuService = require('./payu.service');
const stuartService = require('./stuart.service');
const { getNgrokUrl } = require('../config/ngrok');
const {
  ORDER_STATUS,
  ORDER_STATUS_TRANSITIONS,
  PAYMENT_STATUS,
  PAYMENT_STATUSES,
  DELIVERY_METHOD,
  PRODUCT_STATUS,
  PRODUCT_OPTION_STATUS,
  DELETE_STATUS,
} = require('../constants/enums');

class OrderService {
  async getOrderByCode(orderCode) {
    if (!orderCode) {
      const error = new Error('Please provide an order code');
      error.statusCode = 400;
      throw error;
    }

    const order = orderRepository.findByCode(orderCode.trim());
    if (!order) {
      const error = new Error('Order not found');
      error.statusCode = 404;
      throw error;
    }

    const items = orderRepository.findItemsByOrderId(order.id);
    return {
      ...order,
      items
    };
  }

  /**
   * Kiểm tra sản phẩm và toàn bộ điều kiện modifier (thuộc sản phẩm, còn hàng, min/max/required theo từng nhóm)
   */
  validateItemAndModifiers(item) {
    const productId = Number(item.product_id || item.id);
    const product = productRepository.findById(productId);

    if (!product || product.is_deleted === DELETE_STATUS.DELETED) {
      const error = new Error(
        `Dish "${item.product_name || product?.name || '#' + productId}" is no longer on the menu or has been deleted.`
      );
      error.statusCode = 400;
      throw error;
    }

    if (product.is_available === PRODUCT_STATUS.UNAVAILABLE) {
      const error = new Error(
        `Dish "${product.name}" is currently out of stock. Please choose another item.`
      );
      error.statusCode = 400;
      throw error;
    }

    // Lấy các nhóm modifier gắn với sản phẩm này từ DB
    const productGroups = db.prepare(`
      SELECT mg.id, mg.name, mg.min_selection, mg.max_selection, mg.is_required
      FROM product_modifier_groups pmg
      JOIN modifier_groups mg ON mg.id = pmg.group_id
      WHERE pmg.product_id = ? AND mg.is_deleted = 0
    `).all(product.id);

    const groupMap = new Map(productGroups.map((g) => [g.id, g]));

    const rawModifierIds = Array.isArray(item.modifier_option_ids) ? item.modifier_option_ids : [];

    const modifierIds = [...new Set(rawModifierIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))];

    let modifiersExtra = 0;
    const modifierNames = [];
    const selectedCountByGroup = new Map();

    for (const modId of modifierIds) {
      const mod = db.prepare(`
        SELECT mo.id, mo.group_id, mo.name, mo.price_modifier, mo.is_available, mo.is_deleted,
               mg.name AS group_name, mg.is_deleted AS group_is_deleted
        FROM modifier_options mo
        JOIN modifier_groups mg ON mg.id = mo.group_id
        WHERE mo.id = ?
      `).get(modId);

      if (!mod || mod.is_deleted === DELETE_STATUS.DELETED || mod.group_is_deleted === DELETE_STATUS.DELETED) {
        const error = new Error(`Option for "${product.name}" has been removed from the system.`);
        error.statusCode = 400;
        throw error;
      }

      if (!groupMap.has(mod.group_id)) {
        const error = new Error(`Option "${mod.name}" does not belong to "${product.name}".`);
        error.statusCode = 400;
        throw error;
      }

      if (mod.is_available === PRODUCT_OPTION_STATUS.UNAVAILABLE) {
        const error = new Error(`Option "${mod.name}" for "${product.name}" is currently out of stock.`);
        error.statusCode = 400;
        throw error;
      }

      modifiersExtra += Number(mod.price_modifier || 0);
      modifierNames.push(mod.name);
      selectedCountByGroup.set(mod.group_id, (selectedCountByGroup.get(mod.group_id) || 0) + 1);
    }

    for (const group of productGroups) {
      const count = selectedCountByGroup.get(group.id) || 0;
      const minRequired = Math.max(Number(group.min_selection || 0), group.is_required ? 1 : 0);
      const maxAllowed = Number(group.max_selection || 0);

      if (minRequired > 0 && count < minRequired) {
        const error = new Error(
          `Please select at least ${minRequired} option(s) for "${group.name}" in "${product.name}".`
        );
        error.statusCode = 400;
        throw error;
      }

      if (maxAllowed > 0 && count > maxAllowed) {
        const error = new Error(
          `You can select at most ${maxAllowed} option(s) for "${group.name}" in "${product.name}".`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    const authoritativeUnitPrice = Number(product.price) + modifiersExtra;
    const quantity = Math.max(1, Number(item.quantity));
    const itemTotal = authoritativeUnitPrice * quantity;
    const selectedModifiersText =
      modifierNames.length > 0
        ? modifierNames.join(', ')
        : (item.selected_modifiers_text || item.options?.selectedOptionNames?.join(', ') || '');

    return {
      product_id: product.id,
      product_name: product.name,
      unit_price: authoritativeUnitPrice,
      quantity,
      total_price: itemTotal,
      selected_modifiers_text: selectedModifiersText,
    };
  }

  async createDeliveryOrder(payload) {
    const {
      customer_name,
      customer_phone,
      delivery_address,
      delivery_lat,
      delivery_long,
      delivery_method,
      note,
      payment_method,
      items,
      voucher_code,
      customer_ip,
    } = payload;

    const method = delivery_method || payload.delivery_mode;

    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const validatedItem = this.validateItemAndModifiers(item);
      subtotal += validatedItem.total_price;
      validatedItems.push(validatedItem);
    }

    // Tính Voucher giảm giá nếu hợp lệ, không hợp lệ hoặc rỗng thì lưu null
    let discount_amount = 0;
    let appliedVoucherCode = null;
    const trimmedVoucher = voucher_code ? String(voucher_code).trim() : '';

    if (trimmedVoucher) {
      try {
        const voucherResult = await voucherService.validateVoucher(trimmedVoucher, subtotal);
        discount_amount = voucherResult.discount_amount;
        appliedVoucherCode = voucherResult.code;
      } catch {
        discount_amount = 0;
        appliedVoucherCode = null;
      }
    }

    // Tính toán lại phí giao hàng trực tiếp từ Stuart Pricing ở Backend (chỉ khi giao tận nơi)
    let shipping_fee = 0;
    if (method !== DELIVERY_METHOD.PICKUP) {
      const pricing = await stuartService.getPricing({
        dropoffAddress: delivery_address.trim(),
        dropoffLat: delivery_lat,
        dropoffLong: delivery_long,
        phone: customer_phone.trim(),
      });
      shipping_fee = Number(pricing.shipping_fee);
    }

    const total_amount = Math.max(0, subtotal + shipping_fee - discount_amount);
    const order_code = 'ORD-' + Date.now();
    const orderData = {
      order_code,
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      delivery_method: method,
      delivery_address: method === DELIVERY_METHOD.PICKUP ? '' : delivery_address.trim(),
      delivery_lat: method === DELIVERY_METHOD.PICKUP ? null : delivery_lat,
      delivery_long: method === DELIVERY_METHOD.PICKUP ? null : delivery_long,
      note: note.trim(),
      payment_method: payment_method.toUpperCase(),
      payment_status: PAYMENT_STATUS.PENDING,
      order_status: ORDER_STATUS.PENDING,
      subtotal,
      shipping_fee,
      discount_amount,
      total_amount,
      voucher_code: appliedVoucherCode
    };

    const newOrderId = orderRepository.createOrderWithItems(orderData, validatedItems);
    const ngrokUrl = getNgrokUrl();
    const notifyUrl = process.env.PAYU_NOTIFY_URL?.trim() || (ngrokUrl ? `${ngrokUrl}/api/payu/webhook` : '');
    const frontendBaseUrl = (process.env.PAYU_CONTINUE_URL?.trim() || 'http://localhost:5173').replace(/\/+$/, '');
    const continueUrl = `${frontendBaseUrl}/payment/status?orderCode=${encodeURIComponent(order_code)}`;

    const payUOrderData = {
      notifyUrl,
      continueUrl,
      customerIp: customer_ip,
      merchantPosId: process.env.PAYU_MERCHANT_POS_ID || process.env.POS_ID,
      totalAmount: String(Math.round(Number(total_amount) * 100)),
      currencyCode: 'PLN',
      extOrderId: order_code,
      products: validatedItems.map((item) => ({
        name: item.product_name,
        unitPrice: String(Math.round(Number(item.unit_price) * 100)),
        quantity: String(item.quantity),
      })),
      description: `Order ${order_code}`,
    };
    const payuRes = await payuService.createOrder(payUOrderData);

    if (payuRes?.orderId) {
      orderRepository.updatePayUOrderId(newOrderId, payuRes.orderId);
    }

    return {
      order_id: newOrderId,
      order_code,
      subtotal,
      shipping_fee,
      discount_amount,
      total_amount,
      order_status: ORDER_STATUS.PENDING,
      redirect_uri: payuRes.redirectUri || null,
      payu_order_id: payuRes.orderId || null,
      payu: payuRes,
    };
  }


  async getAllOrders() {
    return orderRepository.getAllOrdersWithItems();
  }

  async getOrders(query = {}) {
    return orderRepository.getOrdersPaginated(query);
  }

  async getOrderById(orderId) {
    const order = orderRepository.getOrderByIdWithItems(orderId);
    if (!order) {
      const error = new Error(`Order #${orderId} not found`);
      error.statusCode = 404;
      throw error;
    }
    return order;
  }

  async updateOrderStatus(orderId, nextStatus, note) {
    const order = orderRepository.getOrderByIdWithItems(orderId);
    if (!order) {
      const error = new Error(`Order #${orderId} not found`);
      error.statusCode = 404;
      throw error;
    }

    const currentStatus = order.order_status;

    // Terminal statuses cannot be changed
    if (currentStatus === ORDER_STATUS.COMPLETED || currentStatus === ORDER_STATUS.FAILED) {
      const error = new Error(`Order #${orderId} is in "${currentStatus}" status and cannot be modified.`);
      error.statusCode = 400;
      throw error;
    }

    if (currentStatus === nextStatus) {
      return order;
    }

    const allowed = ORDER_STATUS_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(nextStatus)) {
      const error = new Error(`Cannot transition order status from "${currentStatus}" to "${nextStatus}".`);
      error.statusCode = 400;
      throw error;
    }

    if (nextStatus === ORDER_STATUS.FAILED && (!note || String(note).trim().length < 3)) {
      const error = new Error('Please provide a failure/cancellation reason (minimum 3 characters).');
      error.statusCode = 400;
      throw error;
    }

    orderRepository.updateOrderStatus(orderId, nextStatus, note ? String(note).trim() : null);

    return orderRepository.getOrderByIdWithItems(orderId);
  }

  async updatePaymentStatus(orderId, paymentStatus) {
    const order = orderRepository.getOrderByIdWithItems(orderId);
    if (!order) {
      const error = new Error(`Order #${orderId} not found`);
      error.statusCode = 404;
      throw error;
    }

    if (!PAYMENT_STATUSES.includes(paymentStatus)) {
      const error = new Error(`Invalid payment status: "${paymentStatus}".`);
      error.statusCode = 400;
      throw error;
    }

    orderRepository.updatePaymentStatus(orderId, paymentStatus);
    return orderRepository.getOrderByIdWithItems(orderId);
  }
}

module.exports = new OrderService();
