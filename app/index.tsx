import { Redirect } from "expo-router";
import { useAuth } from "@/contexts/auth-context";

const IndexPage = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(tabs)/home" />;
};

export default IndexPage;
