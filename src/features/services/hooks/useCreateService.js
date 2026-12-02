import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createService } from '../api/servicesApi';

const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createService,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['services', 'list'],
      });
    },
  });
};

export default useCreateService;