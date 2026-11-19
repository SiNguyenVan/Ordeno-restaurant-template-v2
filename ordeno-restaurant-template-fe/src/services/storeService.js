import apiClient from './apiClient';

/**
 * Lấy danh sách chi nhánh nhà hàng từ Backend API
 */
export const getStores = async () => {
  const response = await apiClient.get('/stores');
  return response.data;
};

/**
 * Lấy chi tiết chi nhánh theo ID
 */
export const getStoreById = async (id) => {
  const response = await apiClient.get(`/stores/${id}`);
  return response.data;
};
