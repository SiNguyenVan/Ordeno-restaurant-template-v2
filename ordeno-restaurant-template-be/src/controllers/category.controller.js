const categoryService = require('../services/category.service');

class CategoryController {
  async getCategories(req, res) {
    try {
      const categories = await categoryService.getAllActiveCategories();
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async getCategoryById(req, res) {
    try {
      const { id } = req.params;
      const category = await categoryService.getCategoryById(id);
      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new CategoryController();
