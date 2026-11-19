import { z } from 'zod';

/**
 * Validation schema for creating a category
 * Note: Slug is automatically generated on Backend via slugify from name.
 */
export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Please enter category name' })
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters'),
  display_order: z.coerce
    .number({ invalid_type_error: 'Display order must be a number' })
    .int('Display order must be an integer')
    .min(0, 'Display order must be greater than or equal to 0')
    .default(1),
  image_url: z
    .string()
    .trim()
    .url('Image URL must be a valid URL (starting with http:// or https://)')
    .or(z.literal(''))
    .optional()
    .nullable(),
  description: z
    .string()
    .trim()
    .max(500, 'Description must not exceed 500 characters')
    .optional()
    .nullable(),
  is_active: z.boolean().default(true),
});

/**
 * Validation schema for updating a category
 */
export const updateCategorySchema = z.object({
  name: z
    .string({ required_error: 'Please enter category name' })
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters'),
  display_order: z.coerce
    .number({ invalid_type_error: 'Display order must be a number' })
    .int('Display order must be an integer')
    .min(0, 'Display order must be greater than or equal to 0')
    .default(1),
  image_url: z
    .string()
    .trim()
    .url('Image URL must be a valid URL (starting with http:// or https://)')
    .or(z.literal(''))
    .optional()
    .nullable(),
  description: z
    .string()
    .trim()
    .max(500, 'Description must not exceed 500 characters')
    .optional()
    .nullable(),
  is_active: z.boolean().default(true),
});

/**
 * Default form values when creating a new category
 */
export const defaultCategoryValues = {
  name: '',
  display_order: 1,
  image_url: '',
  description: '',
  is_active: true,
};

