
import { useQuery } from '@tanstack/react-query';
import { getAccounts, getEmployees } from '../api/accountsApi';

const useRecentAccounts = (categoryId) => {
  const isEmployeeCategory = Number(categoryId) === 3;

  return useQuery({
    queryKey: ['accounts', 'recent', categoryId],

    queryFn: () => {
      if (isEmployeeCategory) {
        return getEmployees({
          page: 1,
          limit: 10,
        });
      }

      return getAccounts({
        categoryId,
        page: 1,
        limit: 10,
      });
    },

    enabled: Boolean(categoryId),
    staleTime: 60 * 1000,
  });
};

export default useRecentAccounts;
