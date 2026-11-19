const express = require('express');
const router = express.Router();
const voucherController = require('../controllers/voucher.controller');

router.get('/', (req, res, next) => voucherController.getVouchers(req, res, next));
router.post('/validate', (req, res, next) => voucherController.validateVoucher(req, res, next));

module.exports = router;
