import { useEffect } from "react";
import { Appearance } from "react-native";
import { useThemeStore } from "@/stores/theme-store";

const useThemeListener = () => {
  const theme = useThemeStore((state) => state.theme);

  // 当用户主动切换 theme 时，同步到系统
  useEffect(() => {
    if (theme === "system") {
      Appearance.setColorScheme(null);
    } else {
      Appearance.setColorScheme(theme);
    }
  }, [theme]);

  // 当系统主题变化时，如果当前是 system，则同步
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      const current = useThemeStore.getState().theme;

      if (current === "system") {
        Appearance.setColorScheme(colorScheme);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
};

export { useThemeListener };
