import { Stack } from "expo-router";
import { MessageProvider } from "@/components/ui/message";

const RootLayout = () => {
  return (
    <MessageProvider>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </MessageProvider>
  );
};

export default RootLayout;
