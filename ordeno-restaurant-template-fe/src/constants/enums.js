/**
 * Centralized Enums for Frontend (mirrors backend src/constants/enums.js)
 * Tables covered: accounts (user), orders, products, modifier_options (product_options), vouchers
 */

// 1. User / Accounts (table: accounts)
export const USER_ROLE = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
});

export const USER_STATUS = Object.freeze({
  ACTIVE: 1,
  INACTIVE: 0,
});

// 2. Orders (table: orders)
export const ORDER_STATUS = Object.freeze({
  PENDING: 'PENDING',
  CONFIRM: 'CONFIRM',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
});

export const PAYMENT_STATUS = Object.freeze({
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
});

export const PAYMENT_METHOD = Object.freeze({
  PAYU: 'payu',
});

export const DELIVERY_METHOD = Object.freeze({
  DELIVERY: 'delivery',
  PICKUP: 'pickup',
});

export const STUART_TRANSPORT_TYPE = Object.freeze({
  WALK: 'walk',
  BIKE: 'bike',
  CARGOBIKE: 'cargobike',
  MOTORBIKE: 'motorbike',
  CAR: 'car',
});

// 3. Products (table: products)
export const PRODUCT_STATUS = Object.freeze({
  AVAILABLE: 1,
  UNAVAILABLE: 0,
});

// 4. Product Options (table: modifier_options)
export const PRODUCT_OPTION_STATUS = Object.freeze({
  AVAILABLE: 1,
  UNAVAILABLE: 0,
});

// 5. Vouchers (table: vouchers)
export const VOUCHER_DISCOUNT_TYPE = Object.freeze({
  PERCENT: 'PERCENT',
  FIXED: 'FIXED',
});

// 6. Common status flags
export const ACTIVE_STATUS = Object.freeze({
  ACTIVE: 1,
  INACTIVE: 0,
});

export const DELETE_STATUS = Object.freeze({
  NOT_DELETED: 0,
  DELETED: 1,
});

export const FILTER_ALL = 'ALL';

// Array helpers for Zod / UI filters
export const USER_ROLES = Object.freeze(Object.values(USER_ROLE));
export const ORDER_STATUSES = Object.freeze(Object.values(ORDER_STATUS));
export const PAYMENT_STATUSES = Object.freeze(Object.values(PAYMENT_STATUS));
export const PAYMENT_METHODS = Object.freeze(Object.values(PAYMENT_METHOD));
export const DELIVERY_METHODS = Object.freeze(Object.values(DELIVERY_METHOD));
export const VOUCHER_DISCOUNT_TYPES = Object.freeze(Object.values(VOUCHER_DISCOUNT_TYPE));
