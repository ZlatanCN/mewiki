import { FlashList } from "@shopify/flash-list";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { CommentItem } from "../comment/comment-item";
import { CommentsSkeleton } from "../comment";
import type { CommentWithStats } from "@/types/comment";
import { CAT_COMMENTS_SECTION_THEME } from "@/constants/theme";
import { useComments } from "@/hooks/comment";

type CatCommentsSectionProps = {
  catId: string;
  onReply: (comment: CommentWithStats) => void;
};

const CatCommentsSection = ({ catId, onReply }: CatCommentsSectionProps) => {
  const {
    data: commentsData,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    isLoading,
  } = useComments(catId);
  const colorScheme = useColorScheme();

  const comments = commentsData?.pages?.flat() ?? [];
  const theme =
    colorScheme === "dark"
      ? CAT_COMMENTS_SECTION_THEME.dark
      : CAT_COMMENTS_SECTION_THEME.light;

  if (isLoading) {
    return <CommentsSkeleton />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.title }]}>
          评论 ({comments.length})
        </Text>
      </View>

      <FlashList
        data={comments}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.emptyText }]}>
              暂无评论，快来抢沙发~
            </Text>
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator size="small" style={styles.footerLoader} />
          ) : null
        }
        renderItem={({ item }) => (
          <CommentItem catId={catId} comment={item} onReply={onReply} />
        )}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 200,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
  },
  footerLoader: {
    marginVertical: 12,
  },
  sectionHeader: {
    paddingBottom: 8,
    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export { CatCommentsSection };
export type { CatCommentsSectionProps };
