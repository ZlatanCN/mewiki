import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { hideAsync } from "expo-splash-screen";
import { useUser } from "@/hooks/user";

const IndexPage = () => {
  const { data: user, isLoading } = useUser();
  const router = useRouter();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (!isLoading && !hasNavigated.current) {
      hasNavigated.current = true;

      // 跳转逻辑：用户未登录 -> 登录页；已登录 -> Tabs 首页
      if (!user) {
        router.replace("/(auth)/login");
      } else {
        router.replace("/(tabs)/home");
      }

      // 双 rAF 延迟隐藏 Splash，确保导航 commit + 帧绘制完成
      requestAnimationFrame(() => {
        requestAnimationFrame(async () => {
          try {
            await hideAsync();
          } catch (e) {
            console.warn("Splash hide failed:", e);
          }
        });
      });
    }
  }, [isLoading, user, router]);

  // 不返回任何 View，Splash 屏会持续显示
  return null;
};

export default IndexPage;
