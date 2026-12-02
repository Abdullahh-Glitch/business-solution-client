import { useQuery } from '@tanstack/react-query';
import { getServiceById } from '../api/servicesApi';

const useService = (id) => {
  return useQuery({
    queryKey: ['services', 'detail', id],
    queryFn: () => getServiceById(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
};

export default useService;