const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');

router.get('/', (req, res, next) => categoryController.getCategories(req, res, next));
router.get('/:id', (req, res, next) => categoryController.getCategoryById(req, res, next));

module.exports = router;
