import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import { Image } from "expo-image";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { LikeButton, useMessage } from "../ui";
import { ReplyItem } from "./reply-item";
import type { UserWithStats } from "@/types/user";
import type { CommentWithStats } from "@/types/comment";
import { useCommentLike, useReplies } from "@/hooks/comment";
import { useTheme } from "@/contexts";

type CommentItemProps = {
  catId: string;
  comment: CommentWithStats;
  onReply: (comment: CommentWithStats) => void;
};

const CommentItem = ({ comment, onReply, catId }: CommentItemProps) => {
  const { theme } = useTheme();
  const commentTheme = theme.commentItem;
  const toggleCommentLikeMutation = useCommentLike(catId);
  const message = useMessage();
  const [state, setState] = useState({
    isExpanded: false,
    repliesListHeight: 1,
  });
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useReplies(state.isExpanded ? comment.id : null);

  const replies = data?.pages.flatMap((page) => page.data) ?? [];
  const loadedCount = replies.length;
  const remainingCount = Math.max(0, comment.reply_count - loadedCount);
  const hasMoreReplies = hasNextPage && remainingCount > 0;
  const user = comment.user_info as UserWithStats;
  const hasReplies = comment.reply_count > 0 || loadedCount > 0;

  const handleLike = async (comment: CommentWithStats) => {
    try {
      await toggleCommentLikeMutation.mutateAsync({
        commentId: comment.id,
      });
    } catch (error) {
      console.error("toggleCommentLikeMutation", error);
      message.error("操作失败，请重试");
    }
  };

  const handleToggleExpanded = () => {
    if (!state.isExpanded) {
      setState((prevState) => ({
        ...prevState,
        repliesListHeight: 1,
      }));
    }
    setState((prevState) => ({
      ...prevState,
      isExpanded: !prevState.isExpanded,
    }));
  };

  return (
    <Animated.View
      layout={LinearTransition.duration(300)}
      style={styles.container}
    >
      {user?.avatar_url ? (
        <Image
          source={user.avatar_url}
          style={styles.avatar}
          transition={300}
        />
      ) : (
        <Ionicons
          color={commentTheme.iconHighlight}
          name="paw"
          size={36}
          style={styles.avatar}
        />
      )}
      <View style={styles.contentContainer}>
        <TouchableOpacity activeOpacity={0.6} onPress={() => onReply(comment)}>
          <Text style={[styles.userName, { color: commentTheme.content }]}>
            {user?.name ?? "匿名用户"}
          </Text>
          <Text style={[styles.content, { color: commentTheme.content }]}>
            {comment.content}
          </Text>
        </TouchableOpacity>
        <View style={styles.metaRow}>
          <Text style={[styles.time, { color: commentTheme.time }]}>
            {formatDistanceToNow(new Date(comment.created_at), {
              addSuffix: true,
              locale: zhCN,
            })}
          </Text>
          {hasReplies && (
            <TouchableOpacity onPress={handleToggleExpanded}>
              <Text
                style={[styles.actionText, { color: commentTheme.actionText }]}
              >
                {state.isExpanded ? (
                  isLoading ? (
                    <ActivityIndicator
                      color={commentTheme.likeActive}
                      size="small"
                    />
                  ) : (
                    "收起回复"
                  )
                ) : (
                  `查看回复(${comment.reply_count})`
                )}
              </Text>
            </TouchableOpacity>
          )}
          <LikeButton
            count={comment.likes_count}
            liked={comment.is_liked}
            size={14}
            onToggle={() => handleLike(comment)}
          />
        </View>

        {state.isExpanded && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={[
              styles.repliesContainer,
              { backgroundColor: commentTheme.repliesBackground },
            ]}
          >
            {isLoading && replies.length === 0 ? (
              <ActivityIndicator color={commentTheme.likeActive} size="small" />
            ) : (
              <FlashList
                nestedScrollEnabled
                contentContainerStyle={styles.repliesListContent}
                data={replies}
                keyExtractor={(item) => item.id}
                ListFooterComponent={
                  hasMoreReplies ? (
                    <TouchableOpacity
                      disabled={isFetchingNextPage}
                      style={styles.loadMoreButton}
                      onPress={() => fetchNextPage()}
                    >
                      {isFetchingNextPage ? (
                        <ActivityIndicator
                          color={commentTheme.likeActive}
                          size="small"
                        />
                      ) : (
                        <Text
                          style={[
                            styles.loadMoreText,
                            { color: commentTheme.actionText },
                          ]}
                        >
                          还有 {remainingCount} 条回复，点击加载更多
                        </Text>
                      )}
                    </TouchableOpacity>
                  ) : null
                }
                renderItem={({ item }) => (
                  <ReplyItem
                    reply={item}
                    rootCommentId={comment.id}
                    onReply={onReply}
                  />
                )}
                style={{ height: state.repliesListHeight, width: "100%" }}
                onContentSizeChange={(_w, h) => {
                  const nextHeight = Math.max(1, h);
                  setState((prevState) => ({
                    ...prevState,
                    repliesListHeight: nextHeight,
                  }));
                }}
              />
            )}
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  actionText: {
    fontSize: 12,
  },
  avatar: {
    borderRadius: 18,
    height: 36,
    marginRight: 10,
    width: 36,
  },
  container: {
    flexDirection: "row",
    paddingVertical: 12,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
  },
  contentContainer: {
    flex: 1,
  },
  loadMoreButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  loadMoreText: {
    fontSize: 12,
  },
  metaRow: {
    alignItems: "center",
    alignSelf: "flex-end",
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  repliesContainer: {
    borderRadius: 8,
    marginTop: 8,
    padding: 8,
  },
  repliesListContent: {
    gap: 6,
    paddingBottom: 4,
  },
  time: {
    fontSize: 12,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
});

export { CommentItem };
