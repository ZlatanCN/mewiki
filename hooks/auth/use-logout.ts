import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";

const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      // 1. 清空当前用户信息缓存
      queryClient.setQueryData(["auth-user"], null);

      // 2. 移除所有查询缓存并取消所有正在进行的请求
      // 这能防止登出后还有残留的业务数据在内存中
      queryClient.clear();

      // 3. 跳转到登录页
      router.replace("/(auth)/login");
    },
  });
};

export { useLogout };
