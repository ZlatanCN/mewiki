import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { MessageProvider } from "@/components/ui";
import { queryClient } from "@/lib/react-query";
import { useTanstackQueryManager } from "@/hooks";
import { useAuthListener } from "@/hooks/auth";
import { useThemeListener } from "@/hooks/user";

const AppRoot = () => {
  useTanstackQueryManager();
  useAuthListener();
  useThemeListener();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <StatusBar />
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="cat/[id]" />
          <Stack.Screen name="cat/add" options={{ presentation: "modal" }} />
        </Stack>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

const RootLayout = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardProvider>
        <MessageProvider>
          <AppRoot />
        </MessageProvider>
      </KeyboardProvider>
    </QueryClientProvider>
  );
};

export default RootLayout;
