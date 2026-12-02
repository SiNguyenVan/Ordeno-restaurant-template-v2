import { z } from 'zod';
import { VOUCHER_DISCOUNT_TYPE, VOUCHER_DISCOUNT_TYPES } from '../constants/enums';

export const createVoucherSchema = z
  .object({
    code: z
      .string({ required_error: 'Podaj kod rabatowy' })
      .trim()
      .toUpperCase()
      .min(3, 'Kod rabatowy musi mieć co najmniej 3 znaki')
      .max(30, 'Kod rabatowy nie może przekraczać 30 znaków')
      .regex(/^[A-Z0-9_-]+$/, 'Kod może zawierać tylko wielkie litery, cyfry, myślnik (-) i podkreślnik (_)'),
    title: z
      .string({ required_error: 'Podaj nazwę kuponu' })
      .trim()
      .min(2, 'Nazwa kuponu musi mieć co najmniej 2 znaki')
      .max(150, 'Nazwa kuponu nie może przekraczać 150 znaków'),
    description: z.string().trim().max(500, 'Opis nie może przekraczać 500 znaków').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES, {
      required_error: 'Wybierz rodzaj rabatu',
    }),
    discount_value: z.coerce
      .number({
        required_error: 'Podaj wartość rabatu',
        invalid_type_error: 'Wartość rabatu musi być liczbą',
      })
      .min(1, 'Wartość rabatu musi być większa niż 0'),
    min_order_amount: z.coerce
      .number({ invalid_type_error: 'Minimalna kwota zamówienia musi być liczbą' })
      .min(0, 'Minimalna kwota zamówienia nie może być ujemna')
      .default(0),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
      z
        .number({ invalid_type_error: 'Maksymalny rabat musi być liczbą' })
        .min(0, 'Maksymalny rabat nie może być ujemny')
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
      .number({ invalid_type_error: 'Limit użyć musi być liczbą' })
      .int('Limit użyć musi być liczbą całkowitą')
      .min(1, 'Limit użyć to minimum 1')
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
      message: 'Rabat procentowy nie może przekraczać 100%',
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
      message: 'Data zakończenia musi być późniejsza lub równa dacie rozpoczęcia',
      path: ['end_date'],
    }
  );

export const updateVoucherSchema = createVoucherSchema;

export const defaultVoucherValues = {
  code: '',
  title: '',
  description: '',
  discount_type: VOUCHER_DISCOUNT_TYPE.FIXED,
  discount_value: 10,
  min_order_amount: 40,
  max_discount_amount: '',
  start_date: '',
  end_date: '',
  usage_limit: 200,
  is_active: true,
};
