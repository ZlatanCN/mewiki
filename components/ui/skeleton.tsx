import type { ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/contexts";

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
  const { theme } = useTheme();
  const t = theme.skeleton;
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withRepeat(
      withSequence(
        withTiming(0.6, { duration: 800 }),
        withTiming(0.25, { duration: 800 }),
      ),
      -1, // 无限循环
      true, // 反转执行
    ),
  }));

  return (
    <Animated.View
      style={[
        {
          width: width,
          height: height,
          borderRadius,
          backgroundColor: t.background,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

export { Skeleton };
