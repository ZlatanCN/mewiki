import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { preventAutoHideAsync } from "expo-splash-screen";
import { MessageProvider } from "@/components/ui";
import { queryClient } from "@/lib/react-query";
import { useTanstackQueryManager } from "@/hooks";
import { useAuthListener } from "@/hooks/auth";
import { useThemeListener } from "@/hooks/user";

preventAutoHideAsync();

const LogicHandlers = () => {
  // useTanstackQueryManager();
  // useAuthListener();
  // useThemeListener();
  return null;
};

const AppRoot = () => {
  useTanstackQueryManager();
  useAuthListener();
  useThemeListener();

  return (
    <>
      <LogicHandlers />
      <StatusBar animated={true} />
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

const RootLayout = () => {
  return (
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
  );
};

export default RootLayout;
