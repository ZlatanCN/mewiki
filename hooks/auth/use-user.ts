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

      // 获取完整的用户信息，包括大学和校区
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select(
          `
          *,
          university:universities(id, name),
          campus:campuses(id, name)
        `,
        )
        .eq("id", session.user.id)
        .single();

      if (userError) {
        // 如果用户表没有数据，返回基础 Auth 信息
        return null;
      }

      return {
        ...session.user,
        ...userData,
      };
    },
    staleTime: Infinity, // 极其重要：防止频繁去服务器查 session
  });
};

export { useUser };
