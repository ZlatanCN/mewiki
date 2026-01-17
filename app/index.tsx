import { useRouter } from "expo-router";
import { useEffect } from "react";
import { supabase } from "@/utils/supabase";

const IndexPage = () => {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/login");
      }
    });
  }, [router]);

  return null;
};

export default IndexPage;
