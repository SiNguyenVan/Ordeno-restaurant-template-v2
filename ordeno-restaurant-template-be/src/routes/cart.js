const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');

// POST /api/cart/calculate - Tính toán lại giá giỏ hàng theo thời gian thực từ Database
router.post('/calculate', (req, res) => cartController.calculate(req, res));

module.exports = router;
