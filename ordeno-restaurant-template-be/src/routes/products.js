const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { USER_ROLE } = require('../constants/enums');

router.post('/', (req, res, next) => productController.getProducts(req, res, next));
router.get('/random', (req, res, next) => productController.getRandomProducts(req, res, next));
router.get('/:id', (req, res, next) => productController.getProductById(req, res, next));
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(USER_ROLE.ADMIN, USER_ROLE.SUPER_ADMIN),
  (req, res, next) => productController.softDeleteProduct(req, res, next)
);

module.exports = router;
