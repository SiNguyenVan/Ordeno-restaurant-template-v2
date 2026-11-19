import apiClient from './apiClient';

/**
 * Lấy cấu hình website thuộc nhóm 'general' (Client)
 */
export const getGeneralSettings = async () => {
  const response = await apiClient.get('/settings/general');
  return response.data;
};

/**
 * Lấy cấu hình website công khai cho Client (bao gồm Restaurant Identity, Physical Address & Delivery Perimeter, v.v.)
 */
export const getPublicSettings = async () => {
  const response = await apiClient.get('/settings');
  return response.data;
};

/**
 * Lấy toàn bộ cấu hình hệ thống (Admin)
 */
export const getAdminSettings = async () => {
  const response = await apiClient.get('/admin/settings');
  return response.data;
};

/**
 * Lấy danh sách toàn bộ rows cấu hình chi tiết (Admin)
 */
export const getAdminSettingRows = async () => {
  const response = await apiClient.get('/admin/settings/rows');
  return response.data;
};

/**
 * Thêm mới một setting đơn lẻ (Admin)
 */
export const createSetting = async (data) => {
  const response = await apiClient.post('/admin/settings', data);
  return response.data;
};

/**
 * Cập nhật một setting theo ID (Admin)
 */
export const updateSettingById = async (id, data) => {
  const response = await apiClient.put(`/admin/settings/${id}`, data);
  return response.data;
};

/**
 * Xóa một setting theo ID (Admin)
 */
export const deleteSettingById = async (id) => {
  const response = await apiClient.delete(`/admin/settings/${id}`);
  return response.data;
};

/**
 * Cập nhật cấu hình hệ thống theo nhóm form (Admin)
 */
export const updateAdminSettings = async (data) => {
  const response = await apiClient.put('/admin/settings', data);
  return response.data;
};

export default {
  getPublicSettings,
  getGeneralSettings,
  getAdminSettings,
  getAdminSettingRows,
  createSetting,
  updateSettingById,
  deleteSettingById,
  updateAdminSettings,
};
