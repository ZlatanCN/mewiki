import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar, useColorScheme, useWindowDimensions } from "react-native";
import { MessageProvider } from "@/components/ui/message";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { queryClient } from "@/lib/react-query";

const AuthLayout = () => {
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        hidden={width >= 600}
      />
      <Stack>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
};

const RootLayout = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MessageProvider>
          <AuthLayout />
        </MessageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default RootLayout;
