const stuartService = require('../services/stuart.service');
const orderRepository = require('../repositories/order.repository');
const paymentSseService = require('../services/paymentSse.service');
const {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYU_STATUS,
  STUART_COMPLETED_STATUSES,
  STUART_ACTIVE_STATUSES,
} = require('../constants/enums');

function mapStuartStatusToOrderStatus(stuartStatus, currentOrderStatus) {
  if (!stuartStatus) return null;
  if (currentOrderStatus === ORDER_STATUS.COMPLETED || currentOrderStatus === ORDER_STATUS.FAILED) {
    return null;
  }

  const normalized = String(stuartStatus).toLowerCase();
  if (STUART_COMPLETED_STATUSES.includes(normalized)) {
    return ORDER_STATUS.COMPLETED;
  }
  if (STUART_ACTIVE_STATUSES.includes(normalized)) {
    return ORDER_STATUS.CONFIRM;
  }
  return null;
}

class StuartController {
  async validateAddress(req, res) {
    try {
      const { address, type = 'delivering', phone } = req.body || {};
      const result = await stuartService.validateAddress({ address, type, phone });
      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Weryfikacja adresu nie powiodła się',
        details: error.stuartData || null,
      });
    }
  }

  async getPricing(req, res) {
    try {
      const {
        address,
        dropoffAddress,
        lat,
        long,
        lng,
        phone,
        transport_type,
      } = req.body || {};

      const result = await stuartService.getPricing({
        dropoffAddress: dropoffAddress || address,
        dropoffLat: lat,
        dropoffLong: long ?? lng,
        phone,
        transportType: transport_type,
      });

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się obliczyć kosztu dostawy Stuart',
        details: error.stuartData || null,
      });
    }
  }

  async handleWebhook(req, res) {
    try {
      const payload = req.body || {};
      const data = payload.data || payload;
      const firstDelivery = Array.isArray(data.deliveries) ? data.deliveries[0] : null;
      const stuartJobId = data.job?.id || (payload.event === 'job' ? data.id : null) || data.job_id || null;
      const stuartDeliveryId = firstDelivery?.id || (payload.event === 'delivery' ? data.id : null) || null;
      const stuartStatus = firstDelivery?.status || data.status || payload.type || null;
      const trackingUrl = firstDelivery?.tracking_url || data.tracking_url || null;

      const driver = firstDelivery?.driver || data.driver || null;
      const courierName = driver
        ? [driver.firstname, driver.lastname].filter(Boolean).join(' ').trim() || driver.name || null
        : null;
      const courierPhone = driver?.phone || null;

      const orderCode =
        firstDelivery?.client_reference ||
        data.client_reference ||
        data.assignment_code ||
        data.job?.assignment_code ||
        null;

      let order = orderCode ? orderRepository.findByCode(orderCode) : null;
      if (!order && stuartJobId) {
        order = orderRepository.findByStuartJobId(stuartJobId);
      }

      if (!order) {
        return res.status(200).json({
          success: true,
          message: 'Webhook zignorowany (nie znaleziono pasującego zamówienia)',
        });
      }

      const nextOrderStatus = mapStuartStatusToOrderStatus(stuartStatus, order.order_status);

      orderRepository.updateStuartTrackingByOrderId(order.id, {
        stuart_job_id: stuartJobId,
        stuart_delivery_id: stuartDeliveryId,
        stuart_status: stuartStatus,
        stuart_tracking_url: trackingUrl,
        courier_name: courierName,
        courier_phone: courierPhone,
        order_status: nextOrderStatus,
      });

      const updatedOrder = orderRepository.findByCode(order.order_code);

      paymentSseService.notifyOrder(order.order_code, {
        status: updatedOrder.payment_status === PAYMENT_STATUS.PAID ? PAYU_STATUS.COMPLETED : updatedOrder.payment_status,
        payment_status: updatedOrder.payment_status,
        order_id: updatedOrder.id,
        order_code: updatedOrder.order_code,
        payu_order_id: updatedOrder.payu_order_id || null,
        total_amount: updatedOrder.total_amount,
        order_status: updatedOrder.order_status,
        stuart_job_id: updatedOrder.stuart_job_id || null,
        stuart_delivery_id: updatedOrder.stuart_delivery_id || null,
        stuart_status: updatedOrder.stuart_status || null,
        stuart_tracking_url: updatedOrder.stuart_tracking_url || null,
        courier_name: updatedOrder.courier_name || null,
        courier_phone: updatedOrder.courier_phone || null,
        message: `Zaktualizowano status dostawy: ${updatedOrder.stuart_status || updatedOrder.order_status}`,
      });

      return res.status(200).json({
        success: true,
        message: 'Webhook Stuart został przetworzony',
      });
    } catch (error) {
      console.error('Błąd webhooka Stuart:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas przetwarzania webhooka Stuart',
      });
    }
  }
}

module.exports = new StuartController();
