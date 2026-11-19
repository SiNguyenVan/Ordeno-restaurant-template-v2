import apiClient from './apiClient';

/**
 * Lấy danh sách danh mục đang hoạt động (Public / Customer)
 */
export const getCategories = async () => {
  const response = await apiClient.get('/categories');
  return response.data;
};

/**
 * Lấy danh sách tất cả danh mục cho Admin kèm số lượng món ăn
 */
export const getAdminCategories = async () => {
  const response = await apiClient.get('/admin/categories');
  return response.data;
};

/**
 * Thêm mới danh mục món ăn (Admin)
 */
export const createAdminCategory = async (categoryData) => {
  const response = await apiClient.post('/admin/categories', categoryData);
  return response.data;
};

/**
 * Cập nhật thông tin danh mục món ăn (Admin)
 */
export const updateAdminCategory = async (id, categoryData) => {
  const response = await apiClient.put(`/admin/categories/${id}`, categoryData);
  return response.data;
};

/**
 * Bật/tắt trạng thái hoạt động của danh mục (Admin)
 */
export const toggleAdminCategory = async (id) => {
  const response = await apiClient.patch(`/admin/categories/${id}/toggle`);
  return response.data;
};

/**
 * Xóa danh mục món ăn (Admin)
 */
export const deleteAdminCategory = async (id) => {
  const response = await apiClient.delete(`/admin/categories/${id}`);
  return response;
};

export default {
  getCategories,
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  toggleAdminCategory,
  deleteAdminCategory,
};
