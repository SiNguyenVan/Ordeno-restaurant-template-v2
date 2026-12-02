/**
 * Order and Payment status configurations
 */
import { ORDER_STATUS, PAYMENT_STATUS } from './enums';

export const ORDER_STATUS_CONFIG = {
  [ORDER_STATUS.PENDING]: {
    label: 'Oczekujące',
    color: '#D97706',
    bg: '#FEF3C7',
    nextStatus: ORDER_STATUS.CONFIRM,
    nextLabel: 'Potwierdź',
  },
  [ORDER_STATUS.CONFIRM]: {
    label: 'Potwierdzone',
    color: '#2563EB',
    bg: '#DBEAFE',
    nextStatus: ORDER_STATUS.COMPLETED,
    nextLabel: 'Zakończ',
  },
  [ORDER_STATUS.COMPLETED]: {
    label: 'Zrealizowane',
    color: '#00B14F',
    bg: '#E6F9EE',
    nextStatus: null,
    nextLabel: null,
  },
  [ORDER_STATUS.FAILED]: {
    label: 'Anulowane',
    color: '#DC2626',
    bg: '#FEE2E2',
    nextStatus: null,
    nextLabel: null,
  },
};

export const PAYMENT_STATUS_CONFIG = {
  [PAYMENT_STATUS.PAID]: { label: 'Opłacone', color: '#00B14F', bg: '#E6F9EE' },
  [PAYMENT_STATUS.PENDING]: { label: 'Nieopłacone', color: '#D97706', bg: '#FEF3C7' },
  [PAYMENT_STATUS.FAILED]: { label: 'Niepowodzenie', color: '#DC2626', bg: '#FEE2E2' },
};
