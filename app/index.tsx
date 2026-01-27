import { Redirect } from "expo-router";
import { useUser } from "@/hooks/auth";

const IndexPage = () => {
  const { data: user } = useUser();

  return user ? (
    <Redirect href="/(tabs)/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
};

export default IndexPage;
