import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  subscribeWithSelector,
} from "zustand/middleware";
import AsyncStorage from "expo-sqlite/kv-store";

type Theme = "system" | "light" | "dark";

type ThemeStore = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const useThemeStore = create<ThemeStore>()(
  subscribeWithSelector(
    persist(
      (set) => ({
        theme: "system",
        setTheme: (theme) => set({ theme }),
      }),
      {
        name: "theme",
        storage: createJSONStorage(() => AsyncStorage),
        partialize: (state) => ({ theme: state.theme }),
      },
    ),
  ),
);

export { Theme, useThemeStore };
