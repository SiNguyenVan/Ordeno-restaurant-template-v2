const express = require('express');
const router = express.Router();

const categoriesRoutes = require('./categories');
const productsRoutes = require('./products');
const ordersRoutes = require('./orders');
const cartRoutes = require('./cart');
const vouchersRoutes = require('./vouchers');
const storesRoutes = require('./stores');
const accountsRoutes = require('./accounts');
const adminRoutes = require('./admin');
const settingsRoutes = require('./settings');
const payuRoutes = require('./payu');
const stuartRoutes = require('./stuart');

router.use('/categories', categoriesRoutes);
router.use('/products', productsRoutes);
router.use('/orders', ordersRoutes);
router.use('/cart', cartRoutes);
router.use('/vouchers', vouchersRoutes);
router.use('/stores', storesRoutes);
router.use('/accounts', accountsRoutes);
router.use('/auth', accountsRoutes);
router.use('/settings', settingsRoutes);
router.use('/admin', adminRoutes);
router.use('/payu', payuRoutes);
router.use('/stuart', stuartRoutes);

module.exports = router;
