import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar, useColorScheme, useWindowDimensions } from "react-native";
import { useFonts } from "expo-font";
import { hideAsync, preventAutoHideAsync } from "expo-splash-screen";
import { useEffect } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { MessageProvider } from "@/components/ui/message";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { queryClient } from "@/lib/react-query";

preventAutoHideAsync();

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
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const [loaded, error] = useFonts({
    Ionicons: require("@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"),
    Entypo: require("@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Entypo.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardProvider>
        <AuthProvider>
          <MessageProvider>
            <StatusBar
              barStyle={
                colorScheme === "dark" ? "light-content" : "dark-content"
              }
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
          </MessageProvider>
        </AuthProvider>
      </KeyboardProvider>
    </QueryClientProvider>
  );
};

export default RootLayout;
