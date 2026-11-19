const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { createOrderSchema, validate } = require('../validations/order.validation');

router.get('/:orderCode', (req, res, next) => orderController.getOrderByCode(req, res, next));
router.post('/', validate(createOrderSchema), (req, res, next) => orderController.createOrder(req, res, next));

module.exports = router;
