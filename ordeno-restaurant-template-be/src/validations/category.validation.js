const { z } = require('zod');

const categorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required' })
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters'),
  description: z.string().trim().max(500, 'Description must not exceed 500 characters').optional().nullable(),
  image_url: z
    .string()
    .trim()
    .optional()
    .nullable(),
  display_order: z.coerce
    .number({ invalid_type_error: 'Display order must be a number' })
    .int('Display order must be an integer')
    .min(0, 'Display order must be greater than or equal to 0')
    .default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

const updateCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(100).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  display_order: z.coerce.number().int().min(0).optional(),
  is_active: z.coerce.boolean().optional(),
});

module.exports = {
  categorySchema,
  updateCategorySchema,
};
