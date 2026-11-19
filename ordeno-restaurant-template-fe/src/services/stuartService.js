import apiClient from './apiClient';

export const validateStuartAddress = async ({ address, type = 'delivering', phone }) => {
  const response = await apiClient.post('/stuart/validate-address', {
    address,
    type,
    ...(phone ? { phone } : {}),
  });
  return response.data;
};

export const getStuartPricing = async ({ address, lat, long, phone }) => {
  const response = await apiClient.post('/stuart/pricing', {
    address,
    lat,
    long,
    ...(phone ? { phone } : {}),
  });
  return response.data;
};

export default {
  validateStuartAddress,
  getStuartPricing,
};
