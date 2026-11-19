const express = require('express');
const router = express.Router();
const settingController = require('../controllers/setting.controller');

// GET /api/settings/general - Lấy cấu hình thuộc group 'general' cho Client
router.get('/general', (req, res) => settingController.getGeneralSettings(req, res));

// GET /api/settings - Lấy cấu hình công khai (hỗ trợ ?group=general)
router.get('/', (req, res) => settingController.getPublicSettings(req, res));

module.exports = router;
