const { Queue } = require('bullmq');
const { redisConfig } = require('../config/redis');

const QUEUE_NAME = 'stuart-delivery';

const stuartDeliveryQueue = new Queue(QUEUE_NAME, {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 10000, // 10s -> 20s -> 40s
    },
    removeOnComplete: {
      age: 3600, // keep 1 hour
      count: 500,
    },
    removeOnFail: {
      age: 24 * 3600, // keep 24 hours for inspection
    },
  },
});

/**
 * Thêm đơn hàng cần gọi shipper Stuart vào hàng đợi
 * @param {number|string} orderId
 * @param {string} orderCode
 * @param {object} [customOpts]
 */
async function addStuartDeliveryJob(orderId, orderCode, customOpts = {}) {
  if (!orderCode) {
    throw new Error('Kod zamówienia (orderCode) jest wymagany do zakolejkowania zadania dostawy Stuart');
  }

  // jobId duy nhất theo mã đơn hàng => đảm bảo tính Idempotency (không bị dispatch trùng lặp)
  const jobId = `stuart-order-${orderCode}`;

  const job = await stuartDeliveryQueue.add(
    'dispatch-delivery',
    {
      orderId,
      orderCode,
      queuedAt: new Date().toISOString(),
    },
    {
      jobId,
      ...customOpts,
    }
  );

  console.log(`[Stuart Queue] Enqueued delivery job #${job.id} for order ${orderCode}`);
  return job;
}

module.exports = {
  QUEUE_NAME,
  stuartDeliveryQueue,
  addStuartDeliveryJob,
};
