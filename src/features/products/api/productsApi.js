import axiosInstance from '../../../services/axiosInstance';

export const getProductCategories = async () => {
  const { data } = await axiosInstance.get('/products/categories');
  return data;
};

export const getProducts = async ({
  page = 1,
  limit = 8,
  search = '',
  categoryId,
  type = 'all',
}) => {
  const { data } = await axiosInstance.get('/products', {
    params: {
      page,
      limit,
      search: search || undefined,
      categoryId: categoryId || undefined,
      type,
    },
  });

  return data;
};

export const createProduct = async (productData) => {
  const { data } = await axiosInstance.post('/products', productData);
  return data;
};

export const updateProduct = async ({ id, productData }) => {
  const { data } = await axiosInstance.put(
    `/products/${id}`,
    productData
  );

  return data;
};