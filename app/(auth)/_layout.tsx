import { Stack } from "expo-router";
import { StatusBar, View, StyleSheet } from "react-native";

const AuthLayout = () => {
  return (
    <View style={styles.container}>
      <StatusBar />
      {/* 共享背景，切换页面时背景不动，只有内容在动 */}
      <View style={styles.backgroundCanvas} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "transparent" },
          // 现代丝滑过渡：水平滑动 + 渐变
          animation: "fade",
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      >
        <Stack.Screen name="login" options={{ title: "登录" }} />
        <Stack.Screen name="register" options={{ title: "注册" }} />
      </Stack>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F3", // 全局底色
  },
  backgroundCanvas: {
    ...StyleSheet.absoluteFillObject,
    // 这里可以放一些全局装饰性的圆圈或模糊背景
    backgroundColor: "#FFF8F3",
  },
});

export default AuthLayout;
