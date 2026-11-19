const cartService = require('../services/cart.service');
const { calculateCartSchema } = require('../validations/cart.validation');

class CartController {
  async calculate(req, res) {
    try {
      const validation = calculateCartSchema.safeParse(req.body);
      if (!validation.success) {
        const issues = validation.error.issues || [];
        return res.status(400).json({
          success: false,
          message: issues[0]?.message || 'Invalid cart data',
          errors: issues,
        });
      }

      const result = await cartService.calculateCart(validation.data);

      res.status(200).json({
        success: true,
        message: 'Cart calculated successfully',
        data: result,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Error calculating cart',
      });
    }
  }
}

module.exports = new CartController();
