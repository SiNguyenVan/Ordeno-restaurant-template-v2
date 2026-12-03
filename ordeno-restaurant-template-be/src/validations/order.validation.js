const { z } = require('zod');
const {
  ORDER_STATUS,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  PAYMENT_METHOD,
  DELIVERY_METHOD,
  DELIVERY_METHODS,
  STUART_TRANSPORT_TYPE,
  FILTER_ALL,
} = require('../constants/enums');

// Regex kiểm tra họ tên tiếng Việt và quốc tế (cho phép chữ cái, dấu tiếng Việt, khoảng trắng, gạch nối, dấu nháy đơn)
const VIETNAMESE_NAME_REGEX = /^[a-zA-ZÀ-ỹ\s'-]+$/u;

/**
 * Kiểm tra và chuẩn hoá số điện thoại người nhận.
 * Hỗ trợ các định dạng được Stuart chấp nhận:
 * - Ba Lan nội địa: 9 chữ số, ví dụ 501234567 -> chuẩn hoá thành +48501234567
 * - Ba Lan có mã vùng 48: 48501234567 hoặc +48501234567 -> +48501234567
 * - Số quốc tế chuẩn E.164: bắt đầu bằng + kèm 8-15 chữ số
 * - Số Việt Nam 10 chữ số bắt đầu bằng 0 (ví dụ 0376654121)
 */
function parseAndValidatePhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { valid: false, message: 'Numer telefonu jest wymagany' };
  }
  const cleaned = rawPhone.trim().replace(/[\s-]/g, '');
  if (!cleaned) {
    return { valid: false, message: 'Numer telefonu jest wymagany' };
  }

  // 1. Poland 9-digit format: e.g. 501234567
  if (/^[1-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: '+48' + cleaned };
  }

  // 2. Poland with 48 prefix (no plus): e.g. 48501234567
  if (/^48[1-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: '+' + cleaned };
  }

  // 3. Poland with +48 prefix: e.g. +48501234567
  if (/^\+48[1-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }

  // 4. Vietnam mobile: 0376654121 hoặc +84...
  if (/^0[1-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }
  if (/^(\+84|84)[1-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned.startsWith('+') ? cleaned : '+' + cleaned };
  }

  // 5. General International E.164: + followed by 8-15 digits
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }

  return {
    valid: false,
    message:
      'Nieprawidłowy format numeru telefonu. Wprowadź poprawny polski numer (np. 501234567 lub +48501234567) lub numer międzynarodowy z kodem kraju (np. +48...)',
  };
}

// Schema validate khi khách hàng tạo đơn hàng mới (createOrder)
const createOrderSchema = z
  .object({
    customer_name: z.string().trim().optional(),
    fullname: z.string().trim().optional(),
    customer_phone: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    phone_number: z.string().trim().optional(),
    delivery_address: z.string().trim().optional(),
    address: z.string().trim().optional(),
    delivery_lat: z.coerce.number().nullable().optional(),
    delivery_long: z.coerce.number().nullable().optional(),
    note: z
      .string()
      .trim()
      .max(500, 'Uwagi nie mogą przekraczać 500 znaków')
      .nullable()
      .optional(),
    driverNote: z
      .string()
      .trim()
      .max(500, 'Uwagi nie mogą przekraczać 500 znaków')
      .nullable()
      .optional(),
    payment_method: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .refine((val) => val === PAYMENT_METHOD.PAYU, {
        message: 'Obsługiwana jest wyłącznie metoda płatności PAYU',
      })
      .optional()
      .default(PAYMENT_METHOD.PAYU),
    items: z
      .array(
        z
          .object({
            id: z.coerce.number().int().positive().optional(),
            product_id: z.coerce.number().int().positive().optional(),
            quantity: z.coerce.number().int().min(1, 'Ilość produktu musi wynosić co najmniej 1').default(1),
          })
          .passthrough()
          .refine((item) => Boolean(item.product_id || item.id), {
            message: 'Każda pozycja w zamówieniu musi zawierać identyfikator produktu',
          }),
        { required_error: 'Twój koszyk jest pusty' }
      )
      .min(1, 'Twój koszyk jest pusty'),
    delivery_method: z.enum(DELIVERY_METHODS).optional(),
    delivery_mode: z.enum(DELIVERY_METHODS).optional().default(DELIVERY_METHOD.DELIVERY),
    transport_type: z
      .enum(Object.values(STUART_TRANSPORT_TYPE))
      .optional()
      .default(STUART_TRANSPORT_TYPE.BIKE),
    voucher_code: z.string().trim().nullable().optional().default(null),
  })
  .superRefine((data, ctx) => {
    // 1. Validate fullname / customer_name
    const name = (data.customer_name || data.fullname || '').trim();
    const nameField = data.fullname !== undefined ? 'fullname' : 'customer_name';
    if (!name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Imię i nazwisko jest wymagane',
        path: [nameField],
      });
    } else if (name.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Imię i nazwisko musi mieć co najmniej 2 znaki',
        path: [nameField],
      });
    } else if (name.length > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Imię i nazwisko nie może przekraczać 100 znaków',
        path: [nameField],
      });
    } else if (!VIETNAMESE_NAME_REGEX.test(name)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Imię i nazwisko może zawierać wyłącznie litery i spacje',
        path: [nameField],
      });
    }

    // 2. Validate phone / customer_phone / phone_number (10-20 digits)
    const rawPhone = (data.customer_phone || data.phone || data.phone_number || '').trim();
    const phoneField =
      data.phone !== undefined
        ? 'phone'
        : data.phone_number !== undefined
        ? 'phone_number'
        : 'customer_phone';
    if (!rawPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Numer telefonu jest wymagany',
        path: [phoneField],
      });
    } else {
      const phoneCheck = parseAndValidatePhone(rawPhone);
      if (!phoneCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: phoneCheck.message,
          path: [phoneField],
        });
      }
    }

    // 3. Validate delivery_address / address (only required when delivery_method is 'delivery')
    const method = data.delivery_method || data.delivery_mode || DELIVERY_METHOD.DELIVERY;
    if (method === DELIVERY_METHOD.DELIVERY) {
      const rawAddress = (data.delivery_address || data.address || '').trim();
      const addressField =
        data.address !== undefined && data.delivery_address === undefined
          ? 'address'
          : 'delivery_address';
      if (!rawAddress) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Adres dostawy jest wymagany',
          path: [addressField],
        });
      } else if (rawAddress.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Adres dostawy musi mieć co najmniej 5 znaków',
          path: [addressField],
        });
      } else if (rawAddress.length > 255) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Adres dostawy nie może przekraczać 255 znaków',
          path: [addressField],
        });
      }
    }
  })
  .transform((data) => {
    const method = data.delivery_method || data.delivery_mode || DELIVERY_METHOD.DELIVERY;
    const finalName = (data.customer_name || data.fullname || '').trim();
    const finalPhone = (data.customer_phone || data.phone || data.phone_number || '').trim();
    const finalAddress = method === DELIVERY_METHOD.PICKUP ? '' : (data.delivery_address || data.address || '').trim();
    const finalNote = (data.note ?? data.driverNote ?? '').trim();
    return {
      ...data,
      delivery_method: method,
      transport_type: data.transport_type || STUART_TRANSPORT_TYPE.BIKE,
      customer_name: finalName,
      fullname: finalName,
      customer_phone: finalPhone,
      phone: finalPhone,
      delivery_address: finalAddress,
      address: finalAddress,
      note: finalNote,
    };
  });

// Schema validate query parameters khi lấy danh sách đơn hàng cho Admin
const getOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  order_status: z
    .enum([FILTER_ALL, ...ORDER_STATUSES])
    .default(FILTER_ALL),
  payment_status: z.enum([FILTER_ALL, ...PAYMENT_STATUSES]).default(FILTER_ALL),
  payment_method: z.string().trim().optional(),
  search: z.string().trim().optional(),
  sort_by: z.enum(['newest', 'oldest', 'total-desc', 'total-asc']).default('newest'),
});

// Schema validate cập nhật trạng thái xử lý đơn hàng
const updateOrderStatusSchema = z
  .object({
    order_status: z.enum(
      ORDER_STATUSES,
      { required_error: 'Status zamówienia jest wymagany' }
    ),
    note: z.string().trim().max(500, 'Uwagi nie mogą przekraczać 500 znaków').optional().nullable(),
  })
  .refine(
    (data) => {
      // Require a reason of at least 3 characters when marking as FAILED
      if (data.order_status === ORDER_STATUS.FAILED) {
        return Boolean(data.note && data.note.trim().length >= 3);
      }
      return true;
    },
    {
      message: 'Podaj powód niepowodzenia/anulowania (minimum 3 znaki)',
      path: ['note'],
    }
  );

// Schema validate payment status update
const updatePaymentStatusSchema = z.object({
  payment_status: z.enum(PAYMENT_STATUSES, {
    required_error: 'Nieprawidłowy status płatności (PENDING, PAID, FAILED)',
  }),
});

// Middleware factory to validate request using Zod Schema
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    if (source === 'query') {
      req.validatedQuery = parsed;
    } else {
      const rawPhone = (parsed.customer_phone || parsed.phone || parsed.phone_number || '').trim();
      const phoneCheck = parseAndValidatePhone(rawPhone);
      const normalizedPhone = phoneCheck.valid ? phoneCheck.normalized : rawPhone;

      req[source] = {
        ...parsed,
        customer_name: (parsed.customer_name || parsed.fullname || '').trim(),
        customer_phone: normalizedPhone,
        delivery_address: (parsed.delivery_address || parsed.address || '').trim(),
        delivery_method: parsed.delivery_method || parsed.delivery_mode || DELIVERY_METHOD.DELIVERY,
      };
    }
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const issues = error.issues || error.errors || [];
      const formattedErrors = issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return res.status(400).json({
        success: false,
        message: formattedErrors[0]?.message || 'Nieprawidłowe dane żądania',
        errors: formattedErrors,
      });
    }
    next(error);
  }
};

module.exports = {
  VIETNAMESE_NAME_REGEX,
  parseAndValidatePhone,
  createOrderSchema,
  getOrdersQuerySchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
  validate,
};
