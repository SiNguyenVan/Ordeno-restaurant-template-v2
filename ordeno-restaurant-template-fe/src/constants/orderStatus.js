/**
 * Order and Payment status configurations
 */
import { ORDER_STATUS, PAYMENT_STATUS } from './enums';

export const ORDER_STATUS_CONFIG = {
  [ORDER_STATUS.PENDING]: {
    label: 'Pending',
    color: '#D97706',
    bg: '#FEF3C7',
    nextStatus: ORDER_STATUS.CONFIRM,
    nextLabel: 'Confirm',
  },
  [ORDER_STATUS.CONFIRM]: {
    label: 'Confirmed',
    color: '#2563EB',
    bg: '#DBEAFE',
    nextStatus: ORDER_STATUS.COMPLETED,
    nextLabel: 'Complete',
  },
  [ORDER_STATUS.COMPLETED]: {
    label: 'Completed',
    color: '#00B14F',
    bg: '#E6F9EE',
    nextStatus: null,
    nextLabel: null,
  },
  [ORDER_STATUS.FAILED]: {
    label: 'Failed',
    color: '#DC2626',
    bg: '#FEE2E2',
    nextStatus: null,
    nextLabel: null,
  },
};

export const PAYMENT_STATUS_CONFIG = {
  [PAYMENT_STATUS.PAID]: { label: 'Paid', color: '#00B14F', bg: '#E6F9EE' },
  [PAYMENT_STATUS.PENDING]: { label: 'Unpaid', color: '#D97706', bg: '#FEF3C7' },
  [PAYMENT_STATUS.FAILED]: { label: 'Failed', color: '#DC2626', bg: '#FEE2E2' },
};
