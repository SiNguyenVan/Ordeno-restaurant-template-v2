const storeService = require('../services/store.service');

class StoreController {
  async getStores(req, res) {
    try {
      const stores = await storeService.getAllActiveStores();
      res.json({
        success: true,
        data: stores
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async getStoreById(req, res) {
    try {
      const { id } = req.params;
      const store = await storeService.getStoreById(id);
      res.json({
        success: true,
        data: store
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new StoreController();
