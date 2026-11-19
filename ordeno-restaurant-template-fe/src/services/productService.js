import apiClient from './apiClient';

/**
 * API 1: Lấy danh sách 8 sản phẩm Feature (Nổi bật) cho màn Home từ Backend
 * Backend response: { success: true, data: { items: Product[], pagination: {...} } }
 */
export const getFeaturedProducts = async (limit = 8) => {
  const response = await apiClient.post('/products', {
    limit,
    is_featured: 1,
  });
  return response.data.items;
};

/**
 * API 2: Lấy danh sách 8 sản phẩm Random (Ngẫu nhiên) cho màn Home từ Backend
 * Backend response: { success: true, count: number, data: Product[] }
 */
export const getRandomProducts = async (limit = 8) => {
  const response = await apiClient.get('/products/random', {
    params: { limit },
  });
  return response.data;
};

/**
 * API Phân Trang: Lấy danh sách sản phẩm theo trang cho trang Menu (mặc định limit = 12)
 * Sử dụng method POST và gửi parameters trong request body
 * Backend response: { success: true, data: { items: Product[], pagination: { page, limit, total, totalPages } } }
 */
export const getProducts = async (params = { page: 1, limit: 12 }) => {
  const response = await apiClient.post('/products', params);
  return response.data;
};

/**
 * Lấy chi tiết một sản phẩm theo ID kèm modifiers và combo items từ Backend
 * Backend response: { success: true, data: ProductDetail }
 */
export const getProductById = async (id) => {
  const response = await apiClient.get(`/products/${id}`);
  return response.data;
};

/**
 * Lấy danh mục món ăn từ Backend
 * Backend response: { success: true, data: Category[] }
 */
export const getCategories = async () => {
  const response = await apiClient.get('/categories');
  return response.data;
};

/**
 * Lấy danh sách voucher khuyến mãi từ Backend
 * Backend response: { success: true, data: Voucher[] }
 */
export const getVouchers = async () => {
  const response = await apiClient.get('/vouchers');
  return response.data;
};

// ========================
// ADMIN PRODUCT APIS
// ========================

/**
 * Lấy danh sách sản phẩm phân trang cho Admin
 */
export const getAdminProducts = async (params = {}) => {
  const response = await apiClient.get('/admin/products', { params });
  return response.data;
};

/**
 * Thêm mới một món ăn (Admin)
 */
export const createAdminProduct = async (productData) => {
  const response = await apiClient.post('/admin/products', productData);
  return response.data;
};

/**
 * Cập nhật thông tin món ăn (Admin)
 */
export const updateAdminProduct = async (id, productData) => {
  const response = await apiClient.put(`/admin/products/${id}`, productData);
  return response.data;
};

/**
 * Bật/tắt trạng thái món ăn (is_available, is_featured)
 */
export const toggleAdminProductField = async (id, field) => {
  const response = await apiClient.patch(`/admin/products/${id}/toggle`, { field });
  return response.data;
};

/**
 * Xóa món ăn (Admin)
 */
export const deleteAdminProduct = async (id) => {
  const response = await apiClient.delete(`/admin/products/${id}`);
  return response;
};

export default {
  getFeaturedProducts,
  getRandomProducts,
  getProducts,
  getProductById,
  getCategories,
  getVouchers,
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  toggleAdminProductField,
  deleteAdminProduct,
};
