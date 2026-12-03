const orderService = require('../services/order.service');

class OrderController {
  async getOrderByCode(req, res) {
    try {
      const { orderCode } = req.params;
      const order = await orderService.getOrderByCode(orderCode);
      res.json({
        success: true,
        data: order
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async createOrder(req, res) {
    try {
      const rawIp =
        req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.ip ||
        req.socket?.remoteAddress ||
        '127.0.0.1';
      const customerIp = rawIp === '::1' ? '127.0.0.1' : rawIp.replace(/^::ffff:/, '');
      const result = await orderService.createDeliveryOrder({
        ...req.body,
        customer_ip: customerIp,
      });
      res.status(201).json({
        success: true,
        message: 'Zamówienie zostało złożone pomyślnie!',
        data: result
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new OrderController();
