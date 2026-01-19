import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { StatusBar, useColorScheme, useWindowDimensions } from "react-native";
import { MessageProvider } from "@/components/ui/message";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/react-query";

const RootLayout = () => {
  const [state, setState] = useState({ isAuthenticated: false });
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();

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
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
          hidden={width >= 600}
        />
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
