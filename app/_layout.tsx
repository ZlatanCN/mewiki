import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { MessageProvider } from "@/components/ui/message";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/react-query";

const QUERY_CLIENT = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 分钟内不重新获取
      gcTime: 1000 * 60 * 30, // 缓存 30 分钟
      retry: 1, // 失败重试 1 次
      refetchOnWindowFocus: true, // 窗口聚焦时刷新
    },
  },
});

const RootLayout = () => {
  const [state, setState] = useState({ isAuthenticated: false });

  // 初始化检查 session
  supabase.auth.getSession().then(({ data: { session } }) => {
    setState((prevState) => ({
      ...prevState,
      isAuthenticated: !!session,
    }));
  });

  // 监听 auth 状态变化
  supabase.auth.onAuthStateChange((event, session) => {
    setState((prevState) => ({
      ...prevState,
      isAuthenticated: !!session,
    }));
  });

  return (
    <QueryClientProvider client={queryClient}>
      <MessageProvider>
        <Stack>
          {/* 未登录时只能访问 (auth) 组 */}
          <Stack.Protected guard={!state.isAuthenticated}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack.Protected>

          {/* 已登录时只能访问 (tabs) 组 */}
          <Stack.Protected guard={state.isAuthenticated}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      </MessageProvider>
    </QueryClientProvider>
  );
};

export default RootLayout;
