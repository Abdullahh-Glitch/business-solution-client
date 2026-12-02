import { useQuery } from '@tanstack/react-query';
import { getProductCategories } from '../api/productsApi';

const useProductCategories = () => {
  return useQuery({
    queryKey: ['products', 'categories'],
    queryFn: getProductCategories,
    staleTime: 5 * 60 * 1000,
  });
};

export default useProductCategories;