import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateEmployee } from '../api/accountsApi';

const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEmployee,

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

export default useUpdateEmployee;