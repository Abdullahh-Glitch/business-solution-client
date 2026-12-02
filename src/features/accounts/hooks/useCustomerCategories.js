import { useQuery } from '@tanstack/react-query';
import { getCustomerCategories } from '../api/accountsApi';

const useCustomerCategories = () => {
  return useQuery({
    queryKey: ['accounts', 'customer-categories'],
    queryFn: getCustomerCategories,
    staleTime: 5 * 60 * 1000,
  });
};

export default useCustomerCategories;