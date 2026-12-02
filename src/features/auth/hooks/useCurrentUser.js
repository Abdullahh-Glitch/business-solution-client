import { useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '../api/authApi';

const useCurrentUser = () => {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export default useCurrentUser;