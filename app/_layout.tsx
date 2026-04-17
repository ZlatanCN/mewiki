import "../global.css";
import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import {
  DefaultTheme,
  DarkTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { preventAutoHideAsync } from "expo-splash-screen";
import { ReactNode } from "react";
import { MessageProvider } from "@/components/ui";
import { queryClient } from "@/lib/react-query";
import { useTanstackQueryManager } from "@/hooks";
import { useAuthListener } from "@/hooks/auth";
import { ThemeProvider, useTheme } from "@/contexts";

preventAutoHideAsync();

const AppRoot = () => {
  useTanstackQueryManager();
  useAuthListener();

  const { colorScheme } = useTheme();

  return (
    <>
      <StatusBar
        animated={true}
        style={colorScheme === "dark" ? "light" : "dark"}
      />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="cat/[id]" />
      </Stack>
    </>
  );
};

const NavigationThemeWrapper = ({ children }: { children: ReactNode }) => {
  const { colorScheme } = useTheme();

  const navigationTheme = colorScheme === "dark" ? DarkTheme : DefaultTheme;

  return (
    <NavigationThemeProvider value={navigationTheme}>
      {children}
    </NavigationThemeProvider>
  );
};

const RootLayout = () => {
  return (
    <ThemeProvider>
      <NavigationThemeWrapper>
        <QueryClientProvider client={queryClient}>
          <MessageProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <KeyboardProvider>
                <BottomSheetModalProvider>
                  <AppRoot />
                </BottomSheetModalProvider>
              </KeyboardProvider>
            </GestureHandlerRootView>
          </MessageProvider>
        </QueryClientProvider>
      </NavigationThemeWrapper>
    </ThemeProvider>
  );
};

export default RootLayout;
