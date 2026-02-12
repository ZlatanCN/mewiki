import { Stack } from "expo-router";
import { useColorScheme } from "react-native";
import { HOME_THEME } from "@/constants/theme";

const HomeLayout = () => {
  const colorScheme = useColorScheme();

  const theme = colorScheme === "dark" ? HOME_THEME.dark : HOME_THEME.light;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.background,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="cat/[id]" />
      <Stack.Screen name="cat/add" options={{ presentation: "modal" }} />
    </Stack>
  );
};

export default HomeLayout;
