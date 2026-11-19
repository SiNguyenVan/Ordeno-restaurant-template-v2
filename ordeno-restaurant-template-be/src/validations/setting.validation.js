const { z } = require('zod');

/**
 * Validation schema for creating a new individual setting
 */
const createSingleSettingSchema = z.object({
  key: z
    .string({ required_error: 'Setting key is required' })
    .trim()
    .min(2, 'Setting key must be at least 2 characters')
    .max(100, 'Setting key cannot exceed 100 characters')
    .regex(
      /^[a-z0-9_.-]+$/,
      'Setting key can only contain lowercase letters, numbers, underscores (_), dashes (-), and dots (.)'
    ),

  value: z
    .any({ required_error: 'Setting value is required' })
    .transform((val) => (val === null || val === undefined ? '' : String(val).trim()))
    .refine((val) => val.length > 0, 'Setting value cannot be empty'),

  group_name: z
    .string()
    .trim()
    .max(50, 'Group name cannot exceed 50 characters')
    .default('general'),

  description: z
    .string()
    .trim()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .nullable(),
});

/**
 * Validation schema for updating an individual setting
 */
const updateSingleSettingSchema = z.object({
  value: z
    .any({ required_error: 'Setting value is required' })
    .transform((val) => (val === null || val === undefined ? '' : String(val).trim()))
    .refine((val) => val.length > 0, 'Setting value cannot be empty'),

  group_name: z
    .string()
    .trim()
    .max(50, 'Group name cannot exceed 50 characters')
    .optional(),

  description: z
    .string()
    .trim()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .nullable(),
});

/**
 * Validation schema for batch updating settings form (Store profile & delivery)
 */
const updateSettingsSchema = z.object({
  restaurant_name: z
    .string({ required_error: 'Restaurant name is required' })
    .trim()
    .min(2, 'Restaurant name must be at least 2 characters')
    .max(100, 'Restaurant name cannot exceed 100 characters')
    .optional(),

  slogan: z.string().trim().max(255, 'Slogan cannot exceed 255 characters').optional().nullable(),

  hotline: z
    .string()
    .trim()
    .min(6, 'Hotline must have at least 6 digits')
    .max(20, 'Hotline cannot exceed 20 characters')
    .optional(),

  email: z
    .string()
    .trim()
    .email('Email is invalid')
    .optional(),

  address: z.string().trim().max(300, 'Address cannot exceed 300 characters').optional(),

  restaurant_address: z
    .string()
    .trim()
    .max(500, 'Restaurant coordinates JSON cannot exceed 500 characters')
    .refine((val) => {
      if (!val) return true;
      try {
        const parsed = JSON.parse(val);
        return (
          parsed &&
          typeof parsed === 'object' &&
          typeof parsed.lat === 'number' &&
          typeof parsed.long === 'number'
        );
      } catch {
        return false;
      }
    }, 'restaurant_address must be a valid JSON string with numeric lat and long')
    .optional()
    .nullable(),

  default_delivery_fee: z.coerce
    .number({ invalid_type_error: 'Delivery fee must be a number' })
    .int('Delivery fee must be an integer')
    .min(0, 'Delivery fee cannot be negative')
    .optional(),

  free_ship_threshold: z.coerce
    .number({ invalid_type_error: 'Free shipping threshold must be a number' })
    .int('Free shipping threshold must be an integer')
    .min(0, 'Free shipping threshold cannot be negative')
    .optional(),

  estimated_time: z.string().trim().max(50).optional(),

  opening_time: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Opening time must be in HH:mm format')
    .optional(),

  closing_time: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Closing time must be in HH:mm format')
    .optional(),

  operating_hours: z.string().trim().max(100).optional(),

  is_open: z.coerce.boolean().optional(),
  auto_accept_orders: z.coerce.boolean().optional(),
  kitchen_rush_mode: z.coerce.boolean().optional(),
  sound_notifications: z.coerce.boolean().optional(),
});

module.exports = {
  createSingleSettingSchema,
  updateSingleSettingSchema,
  updateSettingsSchema,
};
