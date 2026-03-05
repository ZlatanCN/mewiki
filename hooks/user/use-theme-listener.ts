import { useLayoutEffect } from "react";
import { Appearance } from "react-native";
import { Theme, useThemeStore } from "@/stores";

const syncTheme = (theme: Theme) => {
  Appearance.setColorScheme(theme === "system" ? "unspecified" : theme);
};

const useThemeListener = () => {
  useLayoutEffect(() => {
    // 初始同步（确保启动时正确）
    syncTheme(useThemeStore.getState().theme);

    // 订阅 theme 变化（不会触发 React 重新渲染）
    const unsubscribe = useThemeStore.subscribe(
      (state) => state.theme,
      (newTheme) => {
        syncTheme(newTheme);
      },
    );

    // 监听系统主题变化
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (useThemeStore.getState().theme === "system") {
        Appearance.setColorScheme(colorScheme);
      }
    });

    return () => {
      unsubscribe();
      subscription.remove();
    };
  }, []);
};

export { useThemeListener };
