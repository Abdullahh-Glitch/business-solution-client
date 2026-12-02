
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateAccount } from '../api/accountsApi';

const useUpdateAccount = (categoryId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAccount,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['accounts', 'recent', categoryId],
      });

      queryClient.invalidateQueries({
        queryKey: ['accounts', 'list', categoryId],
      });
    },
  });
};

export default useUpdateAccount;
