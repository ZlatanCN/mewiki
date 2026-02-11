import React, { useEffect, useRef } from "react";
import { Animated, useColorScheme, ViewStyle } from "react-native";
import { SKELETON_THEME } from "@/constants/theme";

type SkeletonProps = {
  width?: ViewStyle["width"];
  height?: ViewStyle["height"];
  borderRadius?: ViewStyle["borderRadius"];
  style?: ViewStyle;
};

const Skeleton = ({
  width,
  height,
  borderRadius = 8,
  style,
}: SkeletonProps) => {
  const colorScheme = useColorScheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  const theme =
    colorScheme === "dark" ? SKELETON_THEME.dark : SKELETON_THEME.light;

  useEffect(() => {
    // 呼吸灯动画：循环 0.3 到 0.7 的透明度
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: theme.highlight,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.25,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [opacity, theme.highlight]);

  return (
    <Animated.View
      style={[
        {
          width: width,
          height: height,
          borderRadius,
          opacity,
          backgroundColor: theme.background,
        },
        style,
      ]}
    />
  );
};

export { Skeleton };
