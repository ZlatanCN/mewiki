import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { LoginForm } from "@/lib/validations";

const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginForm) => {
      const { data: authData, error } =
        await supabase.auth.signInWithPassword(data);

      if (error) {
        throw error;
      }

      return authData.user;
    },
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useLogin };
