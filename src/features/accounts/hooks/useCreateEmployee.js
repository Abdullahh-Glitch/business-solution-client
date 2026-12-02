import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEmployee } from '../api/accountsApi';

const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmployee,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['employees', 'list'],
      });

      queryClient.invalidateQueries({
        queryKey: ['accounts', 'list', 3],
      });

      queryClient.invalidateQueries({
        queryKey: ['accounts', 'recent', 3],
      });
    },
  });
};

export default useCreateEmployee;