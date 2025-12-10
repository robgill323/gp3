import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export const getIpIntel = async () => {
  const response = await api.get('/ipintel/');
  return response.data;
};

export const getIpIntelStats = async () => {
  const response = await api.get('/ipintel/stats');
  return response.data;
};

export default api;
