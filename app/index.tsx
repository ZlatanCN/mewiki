import { Redirect } from "expo-router";
import { View, ActivityIndicator, useColorScheme } from "react-native";
import { useUser } from "@/hooks/auth";
import { INDEX_THEME } from "@/constants/theme";

const IndexPage = () => {
  const { data: user, isLoading } = useUser();
  const colorScheme = useColorScheme();

  const theme = colorScheme === "dark" ? INDEX_THEME.dark : INDEX_THEME.light;

  console.log("user", user);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={theme.loading} size="large" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(tabs)/home" />;
};

export default IndexPage;
