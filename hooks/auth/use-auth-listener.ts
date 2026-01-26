import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

const useAuthListener = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // 关键：手动更新 TanStack Query 缓存
      if (session?.user) {
        queryClient.setQueryData(["auth-user"], session.user);
      } else {
        queryClient.setQueryData(["auth-user"], null);
        queryClient.clear(); // 登出时清理所有业务数据缓存
      }
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);
};

export { useAuthListener };
