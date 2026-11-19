import apiClient from './apiClient';

/**
 * Lấy danh sách voucher khuyến mãi cho Admin
 */
export const getAdminVouchers = async () => {
  const response = await apiClient.get('/admin/vouchers');
  return response.data !== undefined ? response.data : response;
};

/**
 * Thêm mới voucher (Admin)
 */
export const createAdminVoucher = async (voucherData) => {
  const response = await apiClient.post('/admin/vouchers', voucherData);
  return response.data !== undefined ? response.data : response;
};

/**
 * Cập nhật voucher (Admin)
 */
export const updateAdminVoucher = async (id, voucherData) => {
  const response = await apiClient.put(`/admin/vouchers/${id}`, voucherData);
  return response.data !== undefined ? response.data : response;
};

/**
 * Bật/tắt trạng thái hoạt động của voucher (Admin)
 */
export const toggleAdminVoucher = async (id) => {
  const response = await apiClient.patch(`/admin/vouchers/${id}/toggle`);
  return response.data !== undefined ? response.data : response;
};

/**
 * Xóa voucher (Admin)
 */
export const deleteAdminVoucher = async (id) => {
  const response = await apiClient.delete(`/admin/vouchers/${id}`);
  return response.data !== undefined ? response.data : response;
};

export default {
  getAdminVouchers,
  createAdminVoucher,
  updateAdminVoucher,
  toggleAdminVoucher,
  deleteAdminVoucher,
};
