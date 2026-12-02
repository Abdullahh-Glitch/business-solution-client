import { useQuery } from '@tanstack/react-query';
import { getServices } from '../api/servicesApi';

const useServices = ({
  page = 1,
  limit = 8,
  search = '',
}) => {
  return useQuery({
    queryKey: ['services', 'list', page, limit, search],
    queryFn: () => getServices({ page, limit, search }),
    placeholderData: (previousData) => previousData,
    staleTime: 60 * 1000,
  });
};

export default useServices;