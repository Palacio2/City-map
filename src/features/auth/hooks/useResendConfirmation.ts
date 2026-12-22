import { useMutation } from '@tanstack/react-query';
import { resendConfirmation } from '../api/authApi';

export const useResendConfirmation = (email: string | undefined) => {
  const { mutate, isPending, isSuccess, isError } = useMutation({ mutationFn: resendConfirmation });

  const resend = () => {
    if (email) mutate(email);
  };

  return { resend, isPending, isSuccess, isError };
};
