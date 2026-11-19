const express = require('express');
const router = express.Router();
const storeController = require('../controllers/store.controller');

router.get('/', (req, res, next) => storeController.getStores(req, res, next));
router.get('/:id', (req, res, next) => storeController.getStoreById(req, res, next));

module.exports = router;
