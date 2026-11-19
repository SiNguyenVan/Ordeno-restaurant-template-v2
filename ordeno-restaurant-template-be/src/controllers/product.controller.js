const productService = require('../services/product.service');

class ProductController {
  async getProducts(req, res) {
    try {
      const {
        category_id,
        category_slug,
        is_featured,
        is_combo,
        search,
        sort_by,
        page = 1,
        limit = 12,
        random,
      } = req.body || {};

      const result = await productService.getProducts({
        category_id,
        category_slug,
        is_featured,
        is_combo,
        search,
        sort_by,
        page,
        limit,
        random: random === true || random === 'true' || random === '1',
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getRandomProducts(req, res) {
    try {
      const limit = Number(req.query.limit) || 8;
      const products = await productService.getRandomProducts(limit);
      res.json({
        success: true,
        count: products.length,
        data: products
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async getProductById(req, res) {
    try {
      const { id } = req.params;
      const product = await productService.getProductById(id);
      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async softDeleteProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await productService.softDeleteProduct(id);
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new ProductController();
