import { Redirect } from "expo-router";
import { ActivityIndicator } from "react-native";
import { useUser } from "@/hooks/auth";

const IndexPage = () => {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return <ActivityIndicator />;
  }

  return user ? (
    <Redirect href="/(tabs)/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
};

export default IndexPage;
