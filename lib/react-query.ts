import {
  QueryClient,
  focusManager,
  onlineManager,
} from "@tanstack/react-query";
import { addNetworkStateListener } from "expo-network";
import { AppState, AppStateStatus, Platform } from "react-native";

// 监听应用状态变化，当应用进入后台时停止发送请求，当应用进入前台时继续发送请求
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (status: AppStateStatus) => {
    focusManager.setFocused(status === "active");
  });
}

// 监听网络状态变化，当网络连接时设置为在线，当网络断开时设置为离线
onlineManager.setEventListener((setOnline) => {
  const eventSubscription = addNetworkStateListener((state) => {
    setOnline(!!state.isConnected);
  });
  return eventSubscription.remove;
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});

export { queryClient };
