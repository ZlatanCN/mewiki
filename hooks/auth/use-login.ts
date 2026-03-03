import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoginForm } from "@/lib/validations";
import { login } from "@/services/auth";

const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginForm) => login(data),
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useLogin };
