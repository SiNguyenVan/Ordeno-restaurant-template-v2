import apiClient from './apiClient';

/**
 * Lấy danh sách đơn hàng có phân trang và bộ lọc (Admin)
 * @param {Object} params - { page, limit, order_status, payment_status, payment_method, search, sort_by }
 */
export const getAdminOrders = async (params = {}) => {
  const response = await apiClient.get('/admin/orders', { params });
  return response.data;
};

/**
 * Lấy chi tiết đơn hàng kèm danh sách món ăn (Admin)
 * @param {string|number} id
 */
export const getAdminOrderDetail = async (id) => {
  const response = await apiClient.get(`/admin/orders/${id}`);
  return response.data;
};

/**
 * Cập nhật trạng thái xử lý đơn hàng (Admin)
 * @param {string|number} id
 * @param {Object} data - { order_status, note }
 */
export const updateAdminOrderStatus = async (id, data) => {
  const response = await apiClient.put(`/admin/orders/${id}/status`, data);
  return response.data;
};

/**
 * Cập nhật trạng thái thanh toán của đơn hàng (Admin)
 * @param {string|number} id
 * @param {Object} data - { payment_status }
 */
export const updateAdminPaymentStatus = async (id, data) => {
  const response = await apiClient.put(`/admin/orders/${id}/payment`, data);
  return response.data;
};

/**
 * Đặt đơn hàng giao tận nơi (Khách hàng)
 * @param {Object} data - { customer_name, customer_phone, delivery_address, items, voucher_code, ... }
 */
export const createDeliveryOrderApi = async (data) => {
  const response = await apiClient.post('/orders', data);
  return response.data;
};

export default {
  createDeliveryOrderApi,
  getAdminOrders,
  getAdminOrderDetail,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
};
