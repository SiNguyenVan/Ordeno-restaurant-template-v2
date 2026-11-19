const express = require('express');
const router = express.Router();
const accountController = require('../controllers/account.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Public route: Đăng nhập
router.post('/login', (req, res, next) => accountController.login(req, res, next));

// Protected routes: Yêu cầu Bearer Token
router.get('/profile', authMiddleware, (req, res, next) => accountController.getProfile(req, res, next));
router.get('/me', authMiddleware, (req, res, next) => accountController.getProfile(req, res, next));

module.exports = router;
