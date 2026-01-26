import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const useUser = () => {
  return useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        return null;
      }

      return session.user;
    },
    staleTime: Infinity, // 极其重要：防止频繁去服务器查 session
  });
};

export { useUser };
