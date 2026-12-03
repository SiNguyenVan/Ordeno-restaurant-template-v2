const { z } = require('zod');

/**
 * Validation schema for creating a new individual setting
 */
const createSingleSettingSchema = z.object({
  key: z
    .string({ required_error: 'Klucz ustawienia jest wymagany' })
    .trim()
    .min(2, 'Klucz ustawienia musi mieć co najmniej 2 znaki')
    .max(100, 'Klucz ustawienia nie może przekraczać 100 znaków')
    .regex(
      /^[a-z0-9_.-]+$/,
      'Klucz ustawienia może zawierać wyłącznie małe litery, cyfry, podkreślenia (_), myślniki (-) i kropki (.)'
    ),

  value: z
    .any({ required_error: 'Wartość ustawienia jest wymagana' })
    .transform((val) => (val === null || val === undefined ? '' : String(val).trim()))
    .refine((val) => val.length > 0, 'Wartość ustawienia nie może być pusta'),

  group_name: z
    .string()
    .trim()
    .max(50, 'Nazwa grupy nie może przekraczać 50 znaków')
    .default('general'),

  description: z
    .string()
    .trim()
    .max(500, 'Opis nie może przekraczać 500 znaków')
    .optional()
    .nullable(),
});

/**
 * Validation schema for updating an individual setting
 */
const updateSingleSettingSchema = z.object({
  value: z
    .any({ required_error: 'Wartość ustawienia jest wymagana' })
    .transform((val) => (val === null || val === undefined ? '' : String(val).trim()))
    .refine((val) => val.length > 0, 'Wartość ustawienia nie może być pusta'),

  group_name: z
    .string()
    .trim()
    .max(50, 'Nazwa grupy nie może przekraczać 50 znaków')
    .optional(),

  description: z
    .string()
    .trim()
    .max(500, 'Opis nie może przekraczać 500 znaków')
    .optional()
    .nullable(),
});

/**
 * Validation schema for batch updating settings form (Store profile & delivery)
 */
const updateSettingsSchema = z.object({
  restaurant_name: z
    .string({ required_error: 'Nazwa restauracji jest wymagana' })
    .trim()
    .min(2, 'Nazwa restauracji musi mieć co najmniej 2 znaki')
    .max(100, 'Nazwa restauracji nie może przekraczać 100 znaków')
    .optional(),

  slogan: z.string().trim().max(255, 'Slogan nie może przekraczać 255 znaków').optional().nullable(),

  hotline: z
    .string()
    .trim()
    .min(6, 'Numer infolinii musi mieć co najmniej 6 cyfr')
    .max(20, 'Numer infolinii nie może przekraczać 20 znaków')
    .optional(),

  email: z
    .string()
    .trim()
    .email('Adres e-mail jest nieprawidłowy')
    .optional(),

  address: z.string().trim().max(300, 'Adres nie może przekraczać 300 znaków').optional(),

  restaurant_address: z
    .string()
    .trim()
    .max(500, 'JSON ze współrzędnymi restauracji nie może przekraczać 500 znaków')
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
    }, 'Pole restaurant_address musi być poprawnym ciągiem JSON z liczbowymi wartościami lat i long')
    .optional()
    .nullable(),

  estimated_time: z.string().trim().max(50).optional(),

  opening_time: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Godzina otwarcia musi być w formacie HH:mm')
    .optional(),

  closing_time: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Godzina zamknięcia musi być w formacie HH:mm')
    .optional(),

  operating_hours: z.string().trim().max(100).optional(),

  is_open: z.coerce.boolean().optional(),
});

module.exports = {
  createSingleSettingSchema,
  updateSingleSettingSchema,
  updateSettingsSchema,
};
