import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteEmployee } from '../api/accountsApi';

const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployee,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['employees', 'list'],
      });

      queryClient.invalidateQueries({
        queryKey: ['accounts', 'list', 3],
      });
    },
  });
};

export default useDeleteEmployee;