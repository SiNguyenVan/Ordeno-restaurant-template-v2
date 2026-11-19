import { z } from 'zod';
import { VOUCHER_DISCOUNT_TYPE, VOUCHER_DISCOUNT_TYPES } from '../constants/enums';

/**
 * Validation schema for creating a voucher (Create Voucher)
 */
export const createVoucherSchema = z
  .object({
    code: z
      .string({ required_error: 'Please enter voucher code' })
      .trim()
      .toUpperCase()
      .min(3, 'Voucher code must be at least 3 characters')
      .max(30, 'Voucher code must not exceed 30 characters')
      .regex(/^[A-Z0-9_-]+$/, 'Voucher code can only contain uppercase letters, numbers, hyphens (-), and underscores (_)'),
    title: z
      .string({ required_error: 'Please enter voucher title' })
      .trim()
      .min(2, 'Voucher title must be at least 2 characters')
      .max(150, 'Title must not exceed 150 characters'),
    description: z.string().trim().max(500, 'Description must not exceed 500 characters').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES, {
      required_error: 'Please select a discount type',
    }),
    discount_value: z.coerce
      .number({
        required_error: 'Please enter discount value',
        invalid_type_error: 'Discount value must be a number',
      })
      .min(1, 'Discount value must be greater than 0'),
    min_order_amount: z.coerce
      .number({ invalid_type_error: 'Minimum order amount must be a number' })
      .min(0, 'Minimum order amount cannot be negative')
      .default(0),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
      z
        .number({ invalid_type_error: 'Maximum discount must be a number' })
        .min(0, 'Maximum discount cannot be negative')
        .nullable()
        .optional()
    ),
    start_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    end_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    usage_limit: z.coerce
      .number({ invalid_type_error: 'Usage limit must be a number' })
      .int('Usage limit must be an integer')
      .min(1, 'Usage limit must be at least 1')
      .default(100),
    is_active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT) {
        return Number(data.discount_value) <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount cannot exceed 100%',
      path: ['discount_value'],
    }
  )
  .refine(
    (data) => {
      if (data.start_date && data.end_date) {
        return new Date(data.end_date) >= new Date(data.start_date);
      }
      return true;
    },
    {
      message: 'End date must be greater than or equal to start date',
      path: ['end_date'],
    }
  );

/**
 * Validation schema for updating a voucher (Update Voucher)
 */
export const updateVoucherSchema = createVoucherSchema;

/**
 * Default form values for Voucher Form
 */
export const defaultVoucherValues = {
  code: '',
  title: '',
  description: '',
  discount_type: VOUCHER_DISCOUNT_TYPE.FIXED,
  discount_value: 20000,
  min_order_amount: 100000,
  max_discount_amount: '',
  start_date: '',
  end_date: '',
  usage_limit: 200,
  is_active: true,
};
