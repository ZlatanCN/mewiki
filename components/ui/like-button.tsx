import {
  TouchableOpacity,
  Text,
  StyleSheet,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  withSpring,
  useAnimatedStyle,
} from "react-native-reanimated";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { LIKE_BUTTON_THEME } from "@/constants/theme";

type LikeButtonProps = {
  liked: boolean;
  count: number;
  onToggle: () => void;
  size?: number;
};

const LikeButton = ({ liked, count, onToggle, size = 16 }: LikeButtonProps) => {
  const colorScheme = useColorScheme();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const theme =
    colorScheme === "dark" ? LIKE_BUTTON_THEME.dark : LIKE_BUTTON_THEME.light;

  const handlePressIn = () => {
    scale.value = withSpring(0.8, { damping: 15, stiffness: 400 });
  };

  const handlePress = async () => {
    await notificationAsync(NotificationFeedbackType.Success);
    onToggle();
  };

  const handlePressOut = async () => {
    // 确保回到原始大小
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.container}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[styles.iconContainer, animatedStyle]}>
        <Ionicons
          color={liked ? theme.heart : theme.inactive}
          name={liked ? "heart" : "heart-outline"}
          size={size}
        />
      </Animated.View>
      <Text
        style={[
          styles.countText,
          { fontSize: size * 0.75 },
          { color: liked ? theme.heart : theme.inactive },
        ]}
      >
        {count}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    padding: 4,
  },
  countText: {
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
  },
  iconContainer: {
    marginRight: 6,
  },
});

export { LikeButton };
