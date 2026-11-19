const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const settingController = require('../controllers/setting.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { USER_ROLE } = require('../constants/enums');
const {
  productSchema,
  updateProductSchema,
  validate,
} = require('../validations/product.validation');
const {
  categorySchema,
  updateCategorySchema,
} = require('../validations/category.validation');
const {
  voucherSchema,
  updateVoucherSchema,
  validate: validateVoucher,
} = require('../validations/voucher.validation');
const {
  getOrdersQuerySchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
  validate: validateOrder,
} = require('../validations/order.validation');

// Áp dụng xác thực Bearer token và kiểm tra quyền Admin/Super Admin cho tất cả API admin
router.use(authMiddleware);
router.use(roleMiddleware(USER_ROLE.ADMIN, USER_ROLE.SUPER_ADMIN));

// Dashboard endpoints
router.get('/dashboard', (req, res, next) => adminController.getDashboard(req, res, next));

// Orders endpoints for admin (Pagination, Detail, State Transitions + Zod Validation)
router.get('/orders', validateOrder(getOrdersQuerySchema, 'query'), (req, res, next) => adminController.getAllOrders(req, res, next));
router.get('/orders/:id', (req, res, next) => adminController.getOrderById(req, res, next));
router.put('/orders/:id/status', validateOrder(updateOrderStatusSchema), (req, res, next) => adminController.updateOrderStatus(req, res, next));
router.put('/orders/:id/payment', validateOrder(updatePaymentStatusSchema), (req, res, next) => adminController.updatePaymentStatus(req, res, next));

// Products endpoints for admin (CRUD + Zod Validation)
router.get('/products', (req, res, next) => adminController.getProducts(req, res, next));
router.post('/products', validate(productSchema), (req, res, next) => adminController.createProduct(req, res, next));
router.put('/products/:id', validate(updateProductSchema), (req, res, next) => adminController.updateProduct(req, res, next));
router.patch('/products/:id/toggle', (req, res, next) => adminController.toggleProductField(req, res, next));
router.delete('/products/:id', (req, res, next) => adminController.deleteProduct(req, res, next));

// Categories endpoints for admin (CRUD + Zod Validation)
router.get('/categories', (req, res, next) => adminController.getAllCategories(req, res, next));
router.post('/categories', validate(categorySchema), (req, res, next) => adminController.createCategory(req, res, next));
router.put('/categories/:id', validate(updateCategorySchema), (req, res, next) => adminController.updateCategory(req, res, next));
router.patch('/categories/:id/toggle', (req, res, next) => adminController.toggleCategoryActive(req, res, next));
router.delete('/categories/:id', (req, res, next) => adminController.deleteCategory(req, res, next));

// Vouchers endpoints for admin (CRUD + Zod Validation)
router.get('/vouchers', (req, res, next) => adminController.getAllVouchers(req, res, next));
router.post('/vouchers', validateVoucher(voucherSchema), (req, res, next) => adminController.createVoucher(req, res, next));
router.put('/vouchers/:id', validateVoucher(updateVoucherSchema), (req, res, next) => adminController.updateVoucher(req, res, next));
router.patch('/vouchers/:id/toggle', (req, res, next) => adminController.toggleVoucherActive(req, res, next));
router.delete('/vouchers/:id', (req, res, next) => adminController.deleteVoucher(req, res, next));

// Settings endpoints for admin
router.get('/settings', (req, res) => settingController.getAdminSettings(req, res));
router.get('/settings/rows', (req, res) => settingController.getAllSettingRows(req, res));
router.post('/settings', (req, res) => settingController.createSetting(req, res));
router.put('/settings', (req, res) => settingController.updateSettings(req, res));
router.put('/settings/:id', (req, res) => settingController.updateSingleSetting(req, res));
router.delete('/settings/:id', (req, res) => settingController.deleteSetting(req, res));

module.exports = router;
