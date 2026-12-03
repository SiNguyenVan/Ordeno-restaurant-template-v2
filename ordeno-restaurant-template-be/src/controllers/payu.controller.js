const orderRepository = require('../repositories/order.repository');
const paymentSseService = require('../services/paymentSse.service');
const { addStuartDeliveryJob } = require('../queues/stuart.queue');
const { verifySignature } = require('../middlewares/payu.middleware');
const {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYU_STATUS,
  FAILED_PAYU_STATUSES,
  DELIVERY_METHOD,
} = require('../constants/enums');

function buildPaymentEventPayload(order, status, extra = {}) {
  return {
    status,
    payment_status: order.payment_status,
    order_id: order.id,
    order_code: order.order_code,
    payu_order_id: order.payu_order_id || null,
    total_amount: order.total_amount,
    order_status: order.order_status || ORDER_STATUS.PENDING,
    delivery_method: order.delivery_method || DELIVERY_METHOD.DELIVERY,
    delivery_address: order.delivery_address || null,
    stuart_job_id: order.stuart_job_id || null,
    stuart_delivery_id: order.stuart_delivery_id || null,
    stuart_status: order.stuart_status || null,
    stuart_tracking_url: order.stuart_tracking_url || null,
    courier_name: order.courier_name || null,
    courier_phone: order.courier_phone || null,
    ...extra,
  };
}

class PayUController {
  async handleWebhook(req, res) {
    try {
      const payuOrder = req.body?.order || req.body;
      const payuStatus = payuOrder?.status;

      const order = orderRepository.findByPayUOrderId(payuOrder.orderId);
      if (payuStatus !== PAYU_STATUS.COMPLETED) {
        if (order && order.payment_status !== PAYMENT_STATUS.PAID && FAILED_PAYU_STATUSES.includes(payuStatus)) {
          orderRepository.updatePaymentStatus(order.id, PAYMENT_STATUS.FAILED);
          orderRepository.updateOrderStatus(order.id, ORDER_STATUS.FAILED, null);
          paymentSseService.notifyOrder(
            order.order_code,
            buildPaymentEventPayload(
              { ...order, payment_status: PAYMENT_STATUS.FAILED, order_status: ORDER_STATUS.FAILED },
              PAYU_STATUS.FAILED,
              {
                payu_status: payuStatus,
                message: `Płatność nie powiodła się (status PayU: ${payuStatus})`,
              }
            )
          );
        }

        const error = new Error(
          `Status zamówienia PayU nie jest COMPLETED (otrzymano: ${payuStatus || 'UNKNOWN'})`
        );
        error.statusCode = 400;
        throw error;
      }

      if (!order) {
        const error = new Error('Nie znaleziono zamówienia dla webhooka PayU');
        error.statusCode = 404;
        throw error;
      }

      if (order.payment_status !== PAYMENT_STATUS.PAID) {
        orderRepository.updatePaymentStatus(order.id, PAYMENT_STATUS.PAID);
      }
      if (order.order_status === ORDER_STATUS.PENDING || order.order_status === ORDER_STATUS.FAILED) {
        orderRepository.updateOrderStatus(order.id, ORDER_STATUS.CONFIRM, null);
      }

      // Đẩy job gọi shipper Stuart vào BullMQ Queue nếu là đơn giao hàng tận nơi
      if (order.delivery_method !== DELIVERY_METHOD.PICKUP && !order.stuart_job_id && order.delivery_address) {
        try {
          await addStuartDeliveryJob(order.id, order.order_code);
        } catch (queueErr) {
          console.error('[PayU Webhook] Nie udało się dodać zadania dostawy Stuart do kolejki:', queueErr.message);
        }
      }

      const freshOrder = orderRepository.findByCode(order.order_code) || {
        ...order,
        payment_status: PAYMENT_STATUS.PAID,
      };

      paymentSseService.notifyOrder(
        order.order_code,
        buildPaymentEventPayload(
          freshOrder,
          PAYU_STATUS.COMPLETED,
          {
            payu_status: PAYU_STATUS.COMPLETED,
            message:
              order.delivery_method === DELIVERY_METHOD.PICKUP
                ? 'Płatność zakończona pomyślnie. Zapraszamy do restauracji po odbiór zamówienia.'
                : 'Płatność zakończona pomyślnie. Zamawianie kuriera...',
          }
        )
      );

      return res.status(200).json({
        success: true,
        message: 'Webhook odebrany',
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async streamPaymentStatus(req, res) {
    const orderCode = (req.params.orderCode).trim();
    if (!orderCode) {
      return res.status(400).json({
        success: false,
        message: 'Kod zamówienia jest wymagany',
      });
    }

    const order = orderRepository.findByCode(orderCode);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Nie znaleziono zamówienia',
      });
    }

    paymentSseService.addClient(order.order_code, req, res);

    const mappedStatus =
      order.payment_status === PAYMENT_STATUS.PAID
        ? PAYU_STATUS.COMPLETED
        : order.payment_status === PAYMENT_STATUS.FAILED
          ? PAYU_STATUS.FAILED
          : PAYU_STATUS.PENDING;

    paymentSseService.sendEvent(
      res,
      buildPaymentEventPayload(order, mappedStatus, {
        message:
          mappedStatus === PAYU_STATUS.COMPLETED
            ? order.delivery_method === DELIVERY_METHOD.PICKUP
              ? 'Płatność zakończona pomyślnie. Zapraszamy do restauracji po odbiór zamówienia.'
              : 'Płatność zakończona pomyślnie'
            : mappedStatus === PAYU_STATUS.FAILED
              ? 'Płatność nie powiodła się lub została anulowana'
              : 'Oczekiwanie na potwierdzenie płatności z PayU',
      })
    );
  }
}

module.exports = new PayUController();
