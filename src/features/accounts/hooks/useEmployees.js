import { useInfiniteQuery } from '@tanstack/react-query';
import { getEmployees } from '../api/accountsApi';

const useEmployees = ({
  categoryId,
  search = '',
  employeeCategoryId,
}) => {
  return useInfiniteQuery({
    queryKey: [
      'employees',
      'list',
      employeeCategoryId,
      search,
    ],

    queryFn: ({ pageParam }) =>
      getEmployees({
        search,
        employeeCategoryId,
        page: pageParam,
        limit: 10,
      }),

    initialPageParam: 1,

    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,

    enabled: Number(categoryId) === 3,
    staleTime: 60 * 1000,
  });
};

export default useEmployees;