import { Stack } from "expo-router";

const HomeLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="cat/[id]" />
      <Stack.Screen name="cat/add" options={{ presentation: "modal" }} />
    </Stack>
  );
};

export default HomeLayout;
