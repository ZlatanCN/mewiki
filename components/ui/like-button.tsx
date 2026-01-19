import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type LikeButtonProps = {
  liked: boolean;
  count: number;
  onToggle: () => void;
  size?: number;
};

const COLORS = {
  heart: "#FF4757",
  inactive: "#636E72",
  bg: "transparent",
} as const;

const LikeButton = ({ liked, count, onToggle, size = 24 }: LikeButtonProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.container}
      onPress={onToggle}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          color={liked ? COLORS.heart : COLORS.inactive}
          name={liked ? "heart" : "heart-outline"}
          size={size}
        />
      </View>

      <Text
        style={[
          styles.countText,
          { fontSize: size * 0.75 },
          liked && styles.likedText,
        ]}
      >
        {count}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
  },
  iconContainer: {
    marginRight: 6,
  },
  countText: {
    color: COLORS.inactive,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  likedText: {
    color: COLORS.heart,
  },
});

export { LikeButton };
