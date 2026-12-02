import { z } from 'zod';

/**
 * Schemat walidacji ustawień restauracji
 */
export const settingSchema = z.object({
  restaurant_name: z
    .string({ required_error: 'Nazwa restauracji jest wymagana' })
    .trim()
    .min(2, 'Nazwa restauracji musi mieć co najmniej 2 znaki')
    .max(100, 'Nazwa restauracji nie może przekraczać 100 znaków'),

  slogan: z.string().trim().max(255, 'Hasło reklamowe nie może przekraczać 255 znaków').optional().nullable(),

  hotline: z
    .string({ required_error: 'Numer infolinii jest wymagany' })
    .trim()
    .min(6, 'Numer infolinii musi mieć co najmniej 6 znaków')
    .max(20, 'Numer infolinii nie może przekraczać 20 znaków'),

  email: z
    .string({ required_error: 'Adres e-mail jest wymagany' })
    .trim()
    .email('Podaj poprawny adres e-mail'),

  address: z
    .string({ required_error: 'Adres jest wymagany' })
    .trim()
    .min(5, 'Adres musi mieć co najmniej 5 znaków')
    .max(300, 'Adres nie może przekraczać 300 znaków'),

  restaurant_address: z.string().trim().optional(),

  default_delivery_fee: z.coerce
    .number({ invalid_type_error: 'Koszt dostawy musi być liczbą' })
    .int('Koszt dostawy musi być liczbą całkowitą')
    .min(0, 'Koszt dostawy nie może być ujemny'),

  free_ship_threshold: z.coerce
    .number({ invalid_type_error: 'Próg darmowej dostawy musi być liczbą' })
    .int('Próg darmowej dostawy musi być liczbą całkowitą')
    .min(0, 'Próg darmowej dostawy nie może być ujemny'),

  estimated_time: z.string().trim().max(50, 'Szacowany czas nie może przekraczać 50 znaków').optional(),

  opening_time: z
    .string({ required_error: 'Godzina otwarcia jest wymagana' })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Godzina otwarcia musi być w formacie HH:mm'),

  closing_time: z
    .string({ required_error: 'Godzina zamknięcia jest wymagana' })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Godzina zamknięcia musi być w formacie HH:mm'),

  operating_hours: z.string().trim().max(100).optional(),

  is_open: z.boolean().default(true),
  auto_accept_orders: z.boolean().default(true),
  kitchen_rush_mode: z.boolean().default(false),
  sound_notifications: z.boolean().default(true),
});

export const defaultSettingValues = {
  restaurant_name: 'ORDENO FOOD',
  slogan: 'Zamawiaj szybko — dostawa pod Twoje drzwi w 20 minut',
  hotline: '+48 22 686 80 00',
  email: 'kontakt@ordenofood.pl',
  address: 'Marszalkowska 142, 00-061 Warszawa, Polska',
  restaurant_address: JSON.stringify({ lat: 52.237049, long: 21.017532 }),
  default_delivery_fee: 5,
  free_ship_threshold: 54,
  estimated_time: '20 - 30 min',
  opening_time: '07:00',
  closing_time: '23:30',
  operating_hours: '07:00 - 23:30 (Codziennie)',
  is_open: true,
  auto_accept_orders: true,
  kitchen_rush_mode: false,
  sound_notifications: true,
};

export const createSettingItemSchema = z.object({
  key: z
    .string({ required_error: 'Klucz ustawienia jest wymagany' })
    .trim()
    .min(2, 'Klucz ustawienia musi mieć co najmniej 2 znaki')
    .max(100, 'Klucz ustawienia nie może przekraczać 100 znaków')
    .regex(
      /^[a-z0-9_.-]+$/,
      'Klucz może zawierać tylko małe litery, cyfry, podkreślniki (_), myślniki (-) i kropki (.)'
    ),

  value: z
    .string({ required_error: 'Wartość ustawienia jest wymagana' })
    .trim()
    .min(1, 'Wartość ustawienia nie może być pusta'),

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
    .nullable()
    .or(z.literal('')),
});

export const updateSettingItemSchema = z.object({
  value: z
    .string({ required_error: 'Wartość ustawienia jest wymagana' })
    .trim()
    .min(1, 'Wartość ustawienia nie może być pusta'),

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
    .nullable()
    .or(z.literal('')),
});

export const defaultSettingItemValues = {
  key: '',
  value: '',
  group_name: 'general',
  description: '',
};
