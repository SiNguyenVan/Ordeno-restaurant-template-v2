const { z } = require('zod');

const productSchema = z.object({
  name: z
    .string({ required_error: 'Product name is required' })
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(150, 'Product name must not exceed 150 characters'),
  category_id: z.coerce
    .number({ required_error: 'Please select a valid category' })
    .int('Invalid category ID')
    .positive('Please select a valid category'),
  price: z.coerce
    .number({ required_error: 'Product price is required', invalid_type_error: 'Product price must be a number' })
    .min(1000, 'Price must be greater than or equal to 1000'),
  original_price: z.coerce
    .number({ invalid_type_error: 'Original price must be a number' })
    .min(1000, 'Original price must be greater than or equal to 1000')
    .optional()
    .nullable(),
  description: z.string().trim().max(1000, 'Description must not exceed 1000 characters').optional().nullable(),
  image_url: z
    .string()
    .trim()
    .optional()
    .nullable(),
  prep_time_minutes: z.coerce
    .number()
    .int()
    .min(1, 'Preparation time must be at least 1 minute')
    .default(15),
  is_featured: z.coerce.boolean().optional().default(false),
  is_combo: z.coerce.boolean().optional().default(false),
  is_available: z.coerce.boolean().optional().default(true),
});

const updateProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(150).optional(),
  category_id: z.coerce.number().int().positive('Please select a valid category').optional(),
  price: z.coerce.number().min(0, 'Price must be greater than or equal to 0').optional(),
  original_price: z.coerce.number().min(0, 'Original price must be greater than or equal to 0').optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  prep_time_minutes: z.coerce.number().int().min(1).optional(),
  is_featured: z.coerce.boolean().optional(),
  is_combo: z.coerce.boolean().optional(),
  is_available: z.coerce.boolean().optional(),
});

/**
 * Middleware factory validate request bằng Zod Schema
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    req[source] = parsed;
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const issues = error.issues || error.errors || [];
      const formattedErrors = issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return res.status(400).json({
        success: false,
        message: formattedErrors[0]?.message || 'Invalid request data',
        errors: formattedErrors,
      });
    }
    next(error);
  }
};

module.exports = {
  productSchema,
  updateProductSchema,
  validate,
};
