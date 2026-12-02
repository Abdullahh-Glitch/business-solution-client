import { useQuery } from '@tanstack/react-query';
import { getAccountCategories } from '../api/accountsApi';

export const useAccountCategories = () => {
  return useQuery({
    queryKey: ['accounts', 'categories'],
    queryFn: getAccountCategories,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export default useAccountCategories;