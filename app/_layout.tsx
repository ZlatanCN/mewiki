import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import { MessageProvider } from "@/components/ui/message";
import { queryClient } from "@/lib/react-query";
import { useTanstackQueryManager } from "@/hooks";
import { useAuthListener } from "@/hooks/auth";

const AppRoot = () => {
  useTanstackQueryManager();
  useAuthListener();

  return (
    <>
      <StatusBar />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="cat/[id]"
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen
          name="cat/add"
          options={{
            presentation: "modal",
            gestureEnabled: true,
          }}
        />
      </Stack>
    </>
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
