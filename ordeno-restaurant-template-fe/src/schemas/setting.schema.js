import { z } from 'zod';

/**
 * Zod validation schema for Restaurant Settings
 */
export const settingSchema = z.object({
  restaurant_name: z
    .string({ required_error: 'Restaurant name is required' })
    .trim()
    .min(2, 'Restaurant name must be at least 2 characters')
    .max(100, 'Restaurant name cannot exceed 100 characters'),

  slogan: z.string().trim().max(255, 'Slogan cannot exceed 255 characters').optional().nullable(),

  hotline: z
    .string({ required_error: 'Hotline is required' })
    .trim()
    .min(6, 'Hotline must be at least 6 digits')
    .max(20, 'Hotline cannot exceed 20 characters'),

  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please enter a valid email address'),

  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(300, 'Address cannot exceed 300 characters'),

  restaurant_address: z.string().trim().optional(),

  default_delivery_fee: z.coerce
    .number({ invalid_type_error: 'Delivery fee must be a number' })
    .int('Delivery fee must be an integer')
    .min(0, 'Delivery fee cannot be negative'),

  free_ship_threshold: z.coerce
    .number({ invalid_type_error: 'Free shipping threshold must be a number' })
    .int('Free shipping threshold must be an integer')
    .min(0, 'Free shipping threshold cannot be negative'),

  estimated_time: z.string().trim().max(50, 'Estimated time cannot exceed 50 characters').optional(),

  opening_time: z
    .string({ required_error: 'Opening time is required' })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Opening time must be in HH:mm format'),

  closing_time: z
    .string({ required_error: 'Closing time is required' })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Closing time must be in HH:mm format'),

  operating_hours: z.string().trim().max(100).optional(),

  is_open: z.boolean().default(true),
  auto_accept_orders: z.boolean().default(true),
  kitchen_rush_mode: z.boolean().default(false),
  sound_notifications: z.boolean().default(true),
});

export const defaultSettingValues = {
  restaurant_name: 'ORDENO FOOD',
  slogan: 'Order Fast - Delivered to Your Doorstep in 20 Minutes',
  hotline: '1900 6868',
  email: 'contact@ordenofood.com',
  address: '128 Xuan Thuy St, Dich Vong Hau, Cau Giay District, Hanoi',
  restaurant_address: JSON.stringify({ lat: 21.0368, long: 105.7824 }),
  default_delivery_fee: 15000,
  free_ship_threshold: 150000,
  estimated_time: '20 - 30 mins',
  opening_time: '07:00',
  closing_time: '23:30',
  operating_hours: '07:00 AM - 11:30 PM (Open Daily)',
  is_open: true,
  auto_accept_orders: true,
  kitchen_rush_mode: false,
  sound_notifications: true,
};

/**
 * Zod validation schema for creating a single setting item
 */
export const createSettingItemSchema = z.object({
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
    .string({ required_error: 'Setting value is required' })
    .trim()
    .min(1, 'Setting value cannot be empty'),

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
    .nullable()
    .or(z.literal('')),
});

/**
 * Zod validation schema for updating a single setting item
 */
export const updateSettingItemSchema = z.object({
  value: z
    .string({ required_error: 'Setting value is required' })
    .trim()
    .min(1, 'Setting value cannot be empty'),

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
    .nullable()
    .or(z.literal('')),
});

export const defaultSettingItemValues = {
  key: '',
  value: '',
  group_name: 'general',
  description: '',
};

