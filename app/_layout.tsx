import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar, useColorScheme, useWindowDimensions } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { MessageProvider } from "@/components/ui/message";
import { queryClient } from "@/lib/react-query";
import { useTanstackQueryManager } from "@/hooks";
import { useAuthListener } from "@/hooks/auth";

const AppRoot = () => {
  useTanstackQueryManager();
  useAuthListener();
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();

  return (
    <>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        hidden={width >= 600}
      />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="cat/[id]" />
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
