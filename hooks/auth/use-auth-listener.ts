import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

const useAuthListener = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // if (
      //   event === "SIGNED_IN" ||
      //   event === "TOKEN_REFRESHED" ||
      //   event === "USER_UPDATED"
      // ) {
      //   // 重点：不要直接 setQueryData 基础 session，而是让 useUser 重新去抓取完整信息
      //   queryClient.setQueryData(["auth-user"], null);
      // }

      console.log("AuthChangeEvent:", event);

      if (event === "SIGNED_OUT") {
        queryClient.setQueryData(["auth-user"], null);
      }
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);
};

export { useAuthListener };
