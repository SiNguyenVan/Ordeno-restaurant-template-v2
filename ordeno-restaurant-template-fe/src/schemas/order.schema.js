import { z } from 'zod';
import {
  ORDER_STATUS,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  PAYMENT_METHOD,
  PAYMENT_METHODS,
  DELIVERY_METHOD,
  DELIVERY_METHODS,
} from '../constants/enums';

export { ORDER_STATUSES, PAYMENT_STATUSES };

// Regex for full name (letters, Vietnamese diacritics, spaces, hyphens, apostrophes)
export const VIETNAMESE_NAME_REGEX = /^[a-zA-ZÀ-ỹ\s'-]+$/u;

export function parseAndValidatePhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { valid: false, message: 'Phone number is required' };
  }
  const cleaned = rawPhone.trim().replace(/[\s-]/g, '');
  if (!cleaned) {
    return { valid: false, message: 'Phone number is required' };
  }
  if (/^[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^48[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^\+48[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^0[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^(\+84|84)[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return { valid: true };
  return {
    valid: false,
    message: 'Invalid phone number (e.g. 501234567 or +48501234567)',
  };
}

export const PHONE_DIGITS_REGEX = /^\+?[0-9\s-]{9,20}$/;

/**
 * Validation schema for checkout / createOrder (Customer)
 */
export const createOrderSchema = z
  .object({
    fullname: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(1, 'Full name is required')
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must not exceed 100 characters')
      .refine((val) => VIETNAMESE_NAME_REGEX.test(val), {
        message: 'Full name can only contain letters and spaces',
      }),
    phone: z
      .string({ required_error: 'Phone number is required' })
      .trim()
      .min(1, 'Phone number is required')
      .refine((val) => parseAndValidatePhone(val).valid, {
        message: 'Invalid phone number (e.g. 501234567 or +48501234567)',
      }),
    deliveryMode: z.enum(DELIVERY_METHODS).default(DELIVERY_METHOD.DELIVERY),
    address: z
      .string()
      .trim()
      .max(255, 'Delivery address must not exceed 255 characters')
      .optional()
      .or(z.literal('')),
    driverNote: z
      .string()
      .trim()
      .max(500, 'Note must not exceed 500 characters')
      .optional()
      .or(z.literal('')),
    deliveryTiming: z.string().default('asap'),
    paymentMethod: z.enum(PAYMENT_METHODS).default(PAYMENT_METHOD.PAYU),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMode === DELIVERY_METHOD.DELIVERY) {
      const addr = (data.address || '').trim();
      if (!addr) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Delivery address is required',
          path: ['address'],
        });
      } else if (addr.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Delivery address must be at least 5 characters',
          path: ['address'],
        });
      }
    }
  });

/**
 * Validation schema for cancelling order with required reason
 */
export const cancelOrderSchema = z.object({
  note: z
    .string()
    .trim()
    .min(3, 'Please provide a cancellation reason (minimum 3 characters)')
    .max(500, 'Cancellation reason must not exceed 500 characters'),
});

/**
 * Validation schema for updating order status
 */
export const updateOrderStatusSchema = z
  .object({
    order_status: z.enum(ORDER_STATUSES, {
      required_error: 'Please select an order status',
    }),
    note: z.string().trim().max(500, 'Note must not exceed 500 characters').optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.order_status === ORDER_STATUS.FAILED) {
        return Boolean(data.note && data.note.trim().length >= 3);
      }
      return true;
    },
    {
      message: 'Please provide a cancellation reason (minimum 3 characters)',
      path: ['note'],
    }
  );

/**
 * Validation schema for updating payment status
 */
export const updatePaymentStatusSchema = z.object({
  payment_status: z.enum(PAYMENT_STATUSES, {
    required_error: 'Invalid payment status',
  }),
});
