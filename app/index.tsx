import { Redirect } from "expo-router";
import { useState, useEffect } from "react";
import { View, ActivityIndicator, useColorScheme } from "react-native";
import { useUser } from "@/hooks/auth";
import { INDEX_THEME } from "@/constants/theme";

const IndexPage = () => {
  const { data: user, isLoading } = useUser();
  const [showTimeout, setShowTimeout] = useState(false);
  const colorScheme = useColorScheme();

  const theme = colorScheme === "dark" ? INDEX_THEME.dark : INDEX_THEME.light;

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTimeout(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading && !showTimeout) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={theme.loading} size="large" />
      </View>
    );
  }

  if (showTimeout && isLoading) {
    return <Redirect href="/(auth)/login" />;
  }

  return user ? (
    <Redirect href="/(tabs)/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
};

export default IndexPage;
