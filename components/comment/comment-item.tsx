import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import { useState } from "react";
import { Comment } from "@/types/comment";
import { COMMENT_ITEM_THEME } from "@/constants/theme";
import { useReplies } from "@/hooks";

type CommentItemProps = {
  comment: Comment;
  onReply: (comment: Comment) => void;
  onLike: (comment: Comment) => void;
};

type ReplyItemProps = {
  reply: Comment;
  onReply: (comment: Comment) => void;
  onLike: (comment: Comment) => void;
};

const ReplyItem = ({ reply, onReply, onLike }: ReplyItemProps) => {
  const colorScheme = useColorScheme();
  const theme =
    colorScheme === "dark" ? COMMENT_ITEM_THEME.dark : COMMENT_ITEM_THEME.light;

  const showReplyPrefix = reply.is_reply_to_reply && reply.reply_to_user;

  return (
    <View style={styles.replyItem}>
      <Image source={{ uri: reply.user?.avatar_url }} style={styles.avatar} />
      <View style={styles.contentContainer}>
        <Text style={[styles.userName, { color: theme.content }]}>
          {reply.user?.name ?? "匿名用户"}
        </Text>
        {showReplyPrefix && (
          <Text style={[styles.content, { color: theme.content }]}>
            回复
            <Text style={styles.atMention}>@{reply.reply_to_user?.name}</Text>：
            {reply.content}
          </Text>
        )}
        {!showReplyPrefix && (
          <Text style={[styles.content, { color: theme.content }]}>
            {reply.content}
          </Text>
        )}
        <View style={styles.metaRow}>
          <Text style={[styles.time, { color: theme.time }]}>
            {formatDistanceToNow(new Date(reply.created_at), {
              addSuffix: true,
              locale: zhCN,
            })}
          </Text>
          <TouchableOpacity onPress={() => onReply(reply)}>
            <Text style={[styles.actionText, { color: theme.actionText }]}>
              回复
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.likeButton}
            onPress={() => onLike(reply)}
          >
            <Ionicons
              color={reply.is_liked ? theme.likeActive : theme.likeInactive}
              name={reply.is_liked ? "heart" : "heart-outline"}
              size={14}
            />
            <Text
              style={[
                styles.likeCount,
                {
                  color: reply.is_liked ? theme.likeActive : theme.likeInactive,
                },
              ]}
            >
              {reply.likes_count}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const CommentItem = ({ comment, onReply, onLike }: CommentItemProps) => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    isExpanded: false,
  });
  const { data: replies, isLoading } = useReplies(comment.id);

  const theme =
    colorScheme === "dark" ? COMMENT_ITEM_THEME.dark : COMMENT_ITEM_THEME.light;

  return (
    <View style={styles.container}>
      <Image source={{ uri: comment.user?.avatar_url }} style={styles.avatar} />
      <View style={styles.contentContainer}>
        <Text style={[styles.userName, { color: theme.content }]}>
          {comment.user?.name ?? "匿名用户"}
        </Text>
        <Text style={[styles.content, { color: theme.content }]}>
          {comment.content}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.time, { color: theme.time }]}>
            {formatDistanceToNow(new Date(comment.created_at), {
              addSuffix: true,
              locale: zhCN,
            })}
          </Text>
          <TouchableOpacity onPress={() => onReply(comment)}>
            <Text style={[styles.actionText, { color: theme.actionText }]}>
              回复
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.likeButton}
            onPress={() => onLike(comment)}
          >
            <Ionicons
              color={comment.is_liked ? theme.likeActive : theme.likeInactive}
              name={comment.is_liked ? "heart" : "heart-outline"}
              size={14}
            />
            <Text
              style={[
                styles.likeCount,
                {
                  color: comment.is_liked
                    ? theme.likeActive
                    : theme.likeInactive,
                },
              ]}
            >
              {comment.likes_count}
            </Text>
          </TouchableOpacity>
        </View>

        {replies && replies.length > 0 && (
          <TouchableOpacity
            onPress={() =>
              setState((prevState) => ({
                ...prevState,
                isExpanded: !prevState.isExpanded,
              }))
            }
          >
            <Text style={[styles.actionText, { color: theme.actionText }]}>
              {state.isExpanded ? "收起回复" : `查看回复(${replies.length})`}
            </Text>
          </TouchableOpacity>
        )}

        {state.isExpanded && (
          <View
            style={[
              styles.repliesContainer,
              { backgroundColor: theme.repliesBackground },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" />
            ) : (
              replies &&
              replies.map((reply) => (
                <ReplyItem
                  key={reply.id}
                  reply={reply}
                  onLike={onLike}
                  onReply={onReply}
                />
              ))
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  contentContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    marginTop: 4,
    gap: 12,
  },
  time: {
    fontSize: 12,
    color: "#999",
  },
  actionText: {
    fontSize: 12,
    color: "#666",
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  likeCount: {
    fontSize: 12,
  },
  repliesContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    gap: 6,
  },
  replyItem: {
    flexDirection: "row",
    gap: 6,
  },
  atMention: {
    color: "#666",
  },
});

export { CommentItem };
