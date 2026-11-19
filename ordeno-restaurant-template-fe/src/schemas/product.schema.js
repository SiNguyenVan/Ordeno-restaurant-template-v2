import { z } from 'zod';

/**
 * Validation schema for creating a dish (Create Product)
 */
export const createProductSchema = z.object({
  name: z
    .string({ required_error: 'Please enter dish name' })
    .trim()
    .min(2, 'Dish name must be at least 2 characters')
    .max(150, 'Dish name must not exceed 150 characters'),
  category_id: z.coerce
    .number({
      required_error: 'Please select a category',
      invalid_type_error: 'Please select a valid category',
    })
    .int('Category ID must be an integer')
    .positive('Please select a valid category'),
  price: z.coerce
    .number({
      required_error: 'Please enter selling price',
      invalid_type_error: 'Price must be a number',
    })
    .min(0, 'Price must be greater than or equal to 0'),
  original_price: z.coerce
    .number({ invalid_type_error: 'Original price must be a number' })
    .min(0, 'Original price must be greater than or equal to 0')
    .optional()
    .nullable()
    .or(z.literal('')),
  prep_time_minutes: z.coerce
    .number({ invalid_type_error: 'Prep time must be a number' })
    .int('Prep time must be an integer')
    .min(1, 'Prep time must be at least 1 minute')
    .default(15),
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
    .max(1000, 'Description must not exceed 1000 characters')
    .optional()
    .nullable(),
  is_featured: z.boolean().default(false),
  is_combo: z.boolean().default(false),
  is_available: z.boolean().default(true),
});

/**
 * Validation schema for updating a dish (Update Product)
 */
export const updateProductSchema = z.object({
  name: z
    .string({ required_error: 'Please enter dish name' })
    .trim()
    .min(2, 'Dish name must be at least 2 characters')
    .max(150, 'Dish name must not exceed 150 characters'),
  category_id: z.coerce
    .number({
      required_error: 'Please select a category',
      invalid_type_error: 'Please select a valid category',
    })
    .int('Category ID must be an integer')
    .positive('Please select a valid category'),
  price: z.coerce
    .number({
      required_error: 'Please enter selling price',
      invalid_type_error: 'Price must be a number',
    })
    .min(0, 'Price must be greater than or equal to 0'),
  original_price: z.coerce
    .number({ invalid_type_error: 'Original price must be a number' })
    .min(0, 'Original price must be greater than or equal to 0')
    .optional()
    .nullable()
    .or(z.literal('')),
  prep_time_minutes: z.coerce
    .number({ invalid_type_error: 'Prep time must be a number' })
    .int('Prep time must be an integer')
    .min(1, 'Prep time must be at least 1 minute')
    .default(15),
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
    .max(1000, 'Description must not exceed 1000 characters')
    .optional()
    .nullable(),
  is_featured: z.boolean().default(false),
  is_combo: z.boolean().default(false),
  is_available: z.boolean().default(true),
});

/**
 * Default form values when creating a new dish
 */
export const defaultProductValues = {
  name: '',
  category_id: 1,
  price: 69000,
  original_price: 89000,
  prep_time_minutes: 15,
  image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
  description: 'Signature dish made with authentic chef recipes and fresh ingredients.',
  is_featured: false,
  is_combo: false,
  is_available: true,
};
