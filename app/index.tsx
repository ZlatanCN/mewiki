import { Redirect } from "expo-router";
import {
  View,
  ActivityIndicator,
  useColorScheme,
  StyleSheet,
} from "react-native";
import { useUser } from "@/hooks/auth";
import { INDEX_THEME } from "@/constants/theme";

const IndexPage = () => {
  const { data: user, isLoading } = useUser();
  const colorScheme = useColorScheme();

  const theme = colorScheme === "dark" ? INDEX_THEME.dark : INDEX_THEME.light;

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.loading} size="large" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(tabs)/home" />;
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});

export default IndexPage;
