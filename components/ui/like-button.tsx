import { startTransition, useOptimistic } from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

type LikeButtonProps = {
  liked: boolean;
  count: number;
  onToggle: (next: boolean) => Promise<void>;
  size?: number;
};

const LikeButton = ({ liked, count, onToggle, size = 24 }: LikeButtonProps) => {
  const [optimistic, addOptimistic] = useOptimistic(
    { liked, count },
    (state, nextLiked: boolean) => ({
      liked: nextLiked,
      count: nextLiked ? state.count + 1 : state.count - 1,
    }),
  );

  const handlePress = async () => {
    const nextState = !optimistic.liked;
    startTransition(() => {
      addOptimistic(nextState);
    });
    await onToggle(nextState);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <Text
        style={[
          styles.icon,
          { fontSize: size },
          optimistic.liked && styles.liked,
        ]}
      >
        {optimistic.liked ? "❤️" : "🤍"}
      </Text>
      <Text style={[styles.count, { fontSize: size - 4 }]}>
        {optimistic.count}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 4,
  },
  liked: {
    color: "#FF4757",
  },
  count: {
    color: "#636E72",
  },
});

export { LikeButton };
