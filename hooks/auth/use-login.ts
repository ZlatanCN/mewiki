import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LoginForm } from "@/lib/validations";
import { login } from "@/services/auth";

const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginForm) => login(data),
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
      router.replace("/(tabs)/home");
    },
  });
};

export { useLogin };
