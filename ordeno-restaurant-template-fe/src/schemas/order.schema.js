import { z } from 'zod';
import {
  ORDER_STATUS,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  PAYMENT_METHOD,
  PAYMENT_METHODS,
  DELIVERY_METHOD,
  DELIVERY_METHODS,
  STUART_TRANSPORT_TYPE,
} from '../constants/enums';

export { ORDER_STATUSES, PAYMENT_STATUSES };

// Regex for full name (letters, Vietnamese diacritics, spaces, hyphens, apostrophes)
export const VIETNAMESE_NAME_REGEX = /^[a-zA-ZÀ-ỹ\s'-]+$/u;

export function parseAndValidatePhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { valid: false, message: 'Numer telefonu jest wymagany' };
  }
  const cleaned = rawPhone.trim().replace(/[\s-]/g, '');
  if (!cleaned) {
    return { valid: false, message: 'Numer telefonu jest wymagany' };
  }
  if (/^[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^48[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^\+48[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^0[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^(\+84|84)[1-9]\d{8}$/.test(cleaned)) return { valid: true };
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return { valid: true };
  return {
    valid: false,
    message: 'Nieprawidłowy numer telefonu (np. 501234567 lub +48501234567)',
  };
}

export const PHONE_DIGITS_REGEX = /^\+?[0-9\s-]{9,20}$/;

/**
 * Schemat walidacji składania zamówienia (Klient)
 */
export const createOrderSchema = z
  .object({
    fullname: z
      .string({ required_error: 'Imię i nazwisko jest wymagane' })
      .trim()
      .min(1, 'Imię i nazwisko jest wymagane')
      .min(2, 'Imię i nazwisko musi mieć co najmniej 2 znaki')
      .max(100, 'Imię i nazwisko nie może przekraczać 100 znaków')
      .refine((val) => VIETNAMESE_NAME_REGEX.test(val), {
        message: 'Imię i nazwisko może zawierać wyłącznie litery i spacje',
      }),
    phone: z
      .string({ required_error: 'Numer telefonu jest wymagany' })
      .trim()
      .min(1, 'Numer telefonu jest wymagany')
      .refine((val) => parseAndValidatePhone(val).valid, {
        message: 'Nieprawidłowy numer telefonu (np. 501234567 lub +48501234567)',
      }),
    deliveryMode: z.enum(DELIVERY_METHODS).default(DELIVERY_METHOD.DELIVERY),
    transportType: z.enum(Object.values(STUART_TRANSPORT_TYPE)).default(STUART_TRANSPORT_TYPE.BIKE),
    address: z
      .string()
      .trim()
      .max(255, 'Adres dostawy nie może przekraczać 255 znaków')
      .optional()
      .or(z.literal('')),
    driverNote: z
      .string()
      .trim()
      .max(500, 'Uwagi nie mogą przekraczać 500 znaków')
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
          message: 'Adres dostawy jest wymagany',
          path: ['address'],
        });
      } else if (addr.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Adres dostawy musi mieć co najmniej 5 znaków',
          path: ['address'],
        });
      }
    }
  });

/**
 * Schemat walidacji anulowania zamówienia
 */
export const cancelOrderSchema = z.object({
  note: z
    .string()
    .trim()
    .min(3, 'Podaj powód anulowania (minimum 3 znaki)')
    .max(500, 'Powód anulowania nie może przekraczać 500 znaków'),
});

/**
 * Schemat walidacji aktualizacji statusu zamówienia
 */
export const updateOrderStatusSchema = z
  .object({
    order_status: z.enum(ORDER_STATUSES, {
      required_error: 'Wybierz status zamówienia',
    }),
    note: z.string().trim().max(500, 'Uwagi nie mogą przekraczać 500 znaków').optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.order_status === ORDER_STATUS.FAILED) {
        return Boolean(data.note && data.note.trim().length >= 3);
      }
      return true;
    },
    {
      message: 'Podaj powód anulowania (minimum 3 znaki)',
      path: ['note'],
    }
  );

/**
 * Schemat walidacji aktualizacji statusu płatności
 */
export const updatePaymentStatusSchema = z.object({
  payment_status: z.enum(PAYMENT_STATUSES, {
    required_error: 'Nieprawidłowy status płatności',
  }),
});
