const { Worker } = require('bullmq');
const { redisConfig } = require('../config/redis');
const { QUEUE_NAME } = require('../queues/stuart.queue');
const orderRepository = require('../repositories/order.repository');
const stuartService = require('../services/stuart.service');
const paymentSseService = require('../services/paymentSse.service');
const { ORDER_STATUS, PAYU_STATUS, DELIVERY_METHOD } = require('../constants/enums');

let worker = null;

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


async function processStuartDeliveryJob(job) {
  const { orderId, orderCode } = job.data;
  console.log(
    `[Stuart Worker] Processing job #${job.id} for order ${orderCode || orderId} (attempt ${job.attemptsMade + 1}/${job.opts.attempts})`
  );

  const order =
    (orderCode ? orderRepository.findByCode(orderCode) : null) ||
    (orderId ? orderRepository.findById(orderId) : null);

  if (!order) {
    console.warn(`[Stuart Worker] Nie znaleziono zamówienia ${orderCode || orderId} w bazie danych. Pomijanie zadania.`);
    return { skipped: true, reason: 'ORDER_NOT_FOUND' };
  }

  if (order.delivery_method === DELIVERY_METHOD.PICKUP) {
    console.log(`[Stuart Worker] Order ${order.order_code} is store pick-up. Skipping Stuart dispatch.`);
    return { skipped: true, reason: 'PICKUP_METHOD' };
  }

  // Idempotency: Nếu đơn đã có Stuart Job ID thì không dispatch lại
  if (order.stuart_job_id) {
    console.log(
      `[Stuart Worker] Order ${order.order_code} already has Stuart Job ID #${order.stuart_job_id}. Skipping duplicate.`
    );
    return { skipped: true, reason: 'ALREADY_DISPATCHED', stuart_job_id: order.stuart_job_id };
  }

  if (!order.delivery_address) {
    console.warn(`[Stuart Worker] Zamówienie ${order.order_code} nie ma adresu dostawy. Pomijanie.`);
    return { skipped: true, reason: 'MISSING_DELIVERY_ADDRESS' };
  }

  const items = orderRepository.findItemsByOrderId(order.id);

  const jobResult = await stuartService.createJob(order, items);
  console.log(
    `[Stuart Worker] Successfully created Stuart job #${jobResult.stuart_job_id} for order ${order.order_code}`
  );

  orderRepository.updateStuartJobInfo(order.id, jobResult);

  const freshOrder = orderRepository.findByCode(order.order_code) || {
    ...order,
    ...jobResult,
  };

  paymentSseService.notifyOrder(
    order.order_code,
    buildPaymentEventPayload(freshOrder, PAYU_STATUS.COMPLETED, {
      payu_status: PAYU_STATUS.COMPLETED,
      message: 'Stuart courier requested successfully',
    })
  );

  return {
    success: true,
    order_code: order.order_code,
    stuart_job_id: jobResult.stuart_job_id,
    stuart_delivery_id: jobResult.stuart_delivery_id,
  };
}

function initStuartWorker() {
  if (worker) return worker;

  worker = new Worker(QUEUE_NAME, processStuartDeliveryJob, {
    connection: redisConfig,
    concurrency: 3,
  });

  worker.on('completed', (job, result) => {
    console.log(`[Stuart Worker] Job #${job.id} COMPLETED:`, result);
  });

  worker.on('failed', (job, err) => {
    console.error(
      `[Stuart Worker] Zadanie #${job?.id} NIE POWIODŁO SIĘ (próba ${job?.attemptsMade}/${job?.opts?.attempts}):`,
      err.message
    );
    if (job && job.attemptsMade >= job.opts.attempts) {
      console.error(
        `[Stuart Worker] BŁĄD KRYTYCZNY: Zadanie #${job.id} trwale nie powiodło się po ${job.attemptsMade} próbach dla zamówienia ${job.data?.orderCode}!`
      );
    }
  });

  worker.on('error', (err) => {
    console.error('[Stuart Worker] Błąd Redis/Workera:', err.message);
  });

  console.log('[Stuart Worker] Initialized and listening for delivery jobs.');
  return worker;
}

async function closeStuartWorker() {
  if (worker) {
    await worker.close();
    worker = null;
    console.log('[Stuart Worker] Worker closed cleanly.');
  }
}

module.exports = {
  initStuartWorker,
  closeStuartWorker,
  processStuartDeliveryJob,
};
