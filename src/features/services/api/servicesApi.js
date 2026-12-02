import axiosInstance from '../../../services/axiosInstance';

export const getServices = async ({
  page = 1,
  limit = 8,
  search = '',
}) => {
  const { data } = await axiosInstance.get('/services', {
    params: {
      page,
      limit,
      search: search || undefined,
    },
  });

  return data;
};

export const getServiceById = async (id) => {
  const { data } = await axiosInstance.get(`/services/${id}`);
  return data;
};

export const createService = async (serviceData) => {
  const { data } = await axiosInstance.post('/services', serviceData);
  return data;
};

export const updateService = async ({ id, serviceData }) => {
  const { data } = await axiosInstance.put(`/services/${id}`, serviceData);
  return data;
};