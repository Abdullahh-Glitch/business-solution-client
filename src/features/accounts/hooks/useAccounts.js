
import { useInfiniteQuery } from '@tanstack/react-query';
import { getAccounts } from '../api/accountsApi';

const useAccounts = ({
  categoryId,
  associatedCategoryId,
  search = '',
}) => {
  return useInfiniteQuery({
    queryKey: [
      'accounts',
      'list',
      categoryId,
      associatedCategoryId,
      search,
    ],

    queryFn: ({ pageParam }) =>
      getAccounts({
        categoryId,
        associatedCategoryId,
        search,
        page: pageParam,
        limit: 10,
      }),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined;
    },

    enabled: Boolean(categoryId),
    staleTime: 60 * 1000,
  });
};

export default useAccounts;
