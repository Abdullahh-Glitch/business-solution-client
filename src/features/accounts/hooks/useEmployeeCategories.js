import { useQuery } from '@tanstack/react-query';
import { getEmployeeCategories } from '../api/accountsApi';

const useEmployeeCategories = () => {
  return useQuery({
    queryKey: ['accounts', 'employee-categories'],
    queryFn: getEmployeeCategories,
    staleTime: 5 * 60 * 1000,
  });
};

export default useEmployeeCategories;