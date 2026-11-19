const express = require('express');
const router = express.Router();
const payuController = require('../controllers/payu.controller');
const { verifyOrder } = require('../middlewares/payu.middleware');

router.post('/webhook', verifyOrder, (req, res, next) =>
  payuController.handleWebhook(req, res, next)
);

router.get('/events/:orderCode', (req, res, next) =>
  payuController.streamPaymentStatus(req, res, next)
);

module.exports = router;
