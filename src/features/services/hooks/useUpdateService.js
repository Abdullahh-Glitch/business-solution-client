import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateService } from '../api/servicesApi';

const useUpdateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateService,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['services', 'list'],
      });

      queryClient.invalidateQueries({
        queryKey: ['services', 'detail', variables.id],
      });
    },
  });
};

export default useUpdateService;