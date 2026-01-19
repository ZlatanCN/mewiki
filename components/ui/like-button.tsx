import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LIKE_BUTTON_THEME } from "@/constants/theme";

type LikeButtonProps = {
  liked: boolean;
  count: number;
  onToggle: () => void;
  size?: number;
};

const LikeButton = ({ liked, count, onToggle, size = 16 }: LikeButtonProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? LIKE_BUTTON_THEME.dark : LIKE_BUTTON_THEME.light;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.container}
      onPress={onToggle}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          color={liked ? theme.heart : theme.inactive}
          name={liked ? "heart" : "heart-outline"}
          size={size}
        />
      </View>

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
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
  },
  iconContainer: {
    marginRight: 6,
  },
  countText: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});

export { LikeButton };
