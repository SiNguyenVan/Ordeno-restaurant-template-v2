import apiClient from './apiClient';

/**
 * Gọi API tính toán lại giá tiền của giỏ hàng theo thời gian thực từ Backend
 * @param {Object} payload - { items, voucher_code, delivery_mode }
 */
export const calculateCartApi = async (payload) => {
  const response = await apiClient.post('/cart/calculate', payload);
  return response.data;
};

export default {
  calculateCartApi,
};
