import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createAccount } from '../api/accountsApi';

const useCreateAccount = (categoryId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAccount,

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

export default useCreateAccount;