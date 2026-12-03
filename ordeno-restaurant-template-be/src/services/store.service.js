const storeRepository = require('../repositories/store.repository');

class StoreService {
  async getAllActiveStores() {
    return storeRepository.findAllActive();
  }

  async getStoreById(id) {
    const store = storeRepository.findById(id);
    if (!store) {
      const error = new Error('Nie znaleziono lokalu.');
      error.statusCode = 404;
      throw error;
    }
    return store;
  }
}

module.exports = new StoreService();
