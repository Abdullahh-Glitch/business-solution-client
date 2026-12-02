import { useMutation } from '@tanstack/react-query';
import { loginUser } from '../api/authApi';

const useLogin = () => {
  return useMutation({
    mutationFn: loginUser,
  });
};

export default useLogin;