import { View, StyleSheet } from "react-native";
import { Skeleton } from "../ui";

const CommentsSkeleton = () => {
  return (
    <View style={styles.commentsSection}>
      <Skeleton
        borderRadius={4}
        height={18}
        style={{ margin: 16, marginBottom: 8 }}
        width="30%"
      />

      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.commentItem}>
          <Skeleton borderRadius={18} height={36} width={36} />
          <View style={styles.commentContent}>
            <Skeleton borderRadius={4} height={14} width="30%" />
            <Skeleton
              borderRadius={4}
              height={40}
              style={{ marginTop: 6 }}
              width="80%"
            />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  commentContent: {
    flex: 1,
  },
  commentItem: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
  },
  commentsSection: {
    paddingBottom: 16,
  },
});

export { CommentsSkeleton };
