import { useColorScheme } from "react-native";
import type { ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useFrameCallback,
} from "react-native-reanimated";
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
  const opacity = useSharedValue(0.25);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const theme =
    colorScheme === "dark" ? SKELETON_THEME.dark : SKELETON_THEME.light;

  useFrameCallback((frameInfo) => {
    "worklet";
    const t = frameInfo.timestamp;
    const phase = (t % 1000) / 1000;
    // 0.25 到 0.6 振荡
    opacity.value = 0.25 + Math.abs(phase * 2 - 1) * 0.35;
  });

  return (
    <Animated.View
      style={[
        {
          width: width,
          height: height,
          borderRadius,
          backgroundColor: theme.background,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

export { Skeleton };
