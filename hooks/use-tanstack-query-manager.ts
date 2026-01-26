import { useEffect } from "react";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { addNetworkStateListener } from "expo-network";
import { AppState, AppStateStatus, Platform } from "react-native";

const useTanstackQueryManager = () => {
  useEffect(() => {
    // 1. 监听网络状态
    onlineManager.setEventListener((setOnline) => {
      const eventSubscription = addNetworkStateListener((state) => {
        setOnline(!!state.isConnected);
      });

      // 返回清理函数给 React Query 内部管理
      return eventSubscription.remove;
    });

    // 2. 监听应用焦点状态
    const appStateSubscription = AppState.addEventListener(
      "change",
      (status: AppStateStatus) => {
        if (Platform.OS !== "web") {
          focusManager.setFocused(status === "active");
        }
      },
    );

    // 组件卸载时清理所有订阅
    return () => {
      appStateSubscription.remove();
    };
  }, []);
};

export { useTanstackQueryManager };
