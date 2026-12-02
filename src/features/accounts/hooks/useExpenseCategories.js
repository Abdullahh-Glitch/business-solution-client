
import { useQuery } from '@tanstack/react-query';
import { getExpenseCategories } from '../api/accountsApi';

const useExpenseCategories = () => {
  return useQuery({
    queryKey: ['accounts', 'expense-categories'],
    queryFn: getExpenseCategories,
    staleTime: 5 * 60 * 1000,
  });
};

export default useExpenseCategories;
