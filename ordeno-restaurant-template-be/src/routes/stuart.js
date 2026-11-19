const express = require('express');
const router = express.Router();
const stuartController = require('../controllers/stuart.controller');

router.post('/validate-address', (req, res) => stuartController.validateAddress(req, res));
router.post('/pricing', (req, res) => stuartController.getPricing(req, res));
router.post('/webhook', (req, res) => stuartController.handleWebhook(req, res));

module.exports = router;
