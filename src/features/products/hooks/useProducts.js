import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../api/productsApi';

const useProducts = ({
  page = 1,
  limit = 8,
  search = '',
  categoryId = '',
  type = 'all',
}) => {
  return useQuery({
    queryKey: [
      'products',
      'list',
      page,
      limit,
      search,
      categoryId,
      type,
    ],

    queryFn: () =>
      getProducts({
        page,
        limit,
        search,
        categoryId,
        type,
      }),

    placeholderData: (previousData) => previousData,
    staleTime: 60 * 1000,
  });
};

export default useProducts;