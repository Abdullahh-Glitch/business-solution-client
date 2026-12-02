
import axiosInstance from '../../../services/axiosInstance';

export const loginUser = async (credentials) => {
  const { data } = await axiosInstance.post('/auth/login', credentials);

  return data;
};

export const getCurrentUser = async () => {
  const { data } = await axiosInstance.get('/auth/me');

  return data.user;
};

export const logoutUser = async () => {
  const { data } = await axiosInstance.post('/auth/logout');

  return data;
};
