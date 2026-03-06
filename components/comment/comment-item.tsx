import { Ionicons } from "@expo/vector-icons";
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
  useAnimatedStyle,
  withTiming,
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
  });
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useReplies(state.isExpanded ? comment.id : null);
  const repliesContainerStyle = useAnimatedStyle(() => ({
    opacity: withTiming(state.isExpanded ? 1 : 0, { duration: 200 }),
    maxHeight: withTiming(state.isExpanded ? 2000 : 0, { duration: 200 }),
    overflow: "hidden",
  }));

  const replies = data?.pages.flatMap((page) => page.data) ?? [];
  const loadedCount = replies.length;
  const remainingCount = Math.max(0, comment.reply_count - loadedCount);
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
            <TouchableOpacity
              onPress={() =>
                setState((prevState) => ({
                  ...prevState,
                  isExpanded: !prevState.isExpanded,
                }))
              }
            >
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

        {replies.length > 0 && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={[
              styles.repliesContainer,
              repliesContainerStyle,
              { backgroundColor: commentTheme.repliesBackground },
            ]}
          >
            <>
              {replies.map((reply) => (
                <ReplyItem
                  key={reply.id}
                  reply={reply}
                  rootCommentId={comment.id}
                  onReply={onReply}
                />
              ))}
              {hasNextPage && remainingCount > 0 && (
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
              )}
            </>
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
    gap: 6,
    marginTop: 8,
    padding: 8,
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
