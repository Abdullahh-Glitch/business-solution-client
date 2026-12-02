import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logoutUser } from '../api/authApi';

const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutUser,

    onSuccess: () => {
      queryClient.setQueryData(['auth', 'me'], null);
      queryClient.clear();
    },
  });
};

export default useLogout;