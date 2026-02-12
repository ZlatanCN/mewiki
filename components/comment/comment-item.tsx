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
  useColorScheme,
  View,
} from "react-native";
import { LikeButton } from "../ui";
import { ReplyItem } from "./reply-item";
import { UserWithStats } from "@/types/user";
import { CommentWithStats } from "@/types/comment";
import { useReplies } from "@/hooks/comment";
import { COMMENT_ITEM_THEME } from "@/constants/theme";

type CommentItemProps = {
  comment: CommentWithStats;
  onReply: (comment: CommentWithStats) => void;
  onLike: (comment: CommentWithStats, rootCommentId?: string | null) => void;
};

const CommentItem = ({ comment, onReply, onLike }: CommentItemProps) => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    isExpanded: false,
  });
  const { data: replies, isLoading } = useReplies(
    state.isExpanded ? comment.id : null,
  );

  const theme =
    colorScheme === "dark" ? COMMENT_ITEM_THEME.dark : COMMENT_ITEM_THEME.light;
  const user = comment.user_info as UserWithStats;
  const hasReplies = comment.reply_count > 0 || (replies && replies.length > 0);

  return (
    <View style={styles.container}>
      {user?.avatar_url ? (
        <Image
          source={user.avatar_url}
          style={styles.avatar}
          transition={300}
        />
      ) : (
        <Ionicons
          color={theme.iconHighlight}
          name="paw"
          size={36}
          style={styles.avatar}
        />
      )}
      <View style={styles.contentContainer}>
        <TouchableOpacity activeOpacity={0.6} onPress={() => onReply(comment)}>
          <Text style={[styles.userName, { color: theme.content }]}>
            {user?.name ?? "匿名用户"}
          </Text>
          <Text style={[styles.content, { color: theme.content }]}>
            {comment.content}
          </Text>
        </TouchableOpacity>
        <View style={styles.metaRow}>
          <Text style={[styles.time, { color: theme.time }]}>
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
              <Text style={[styles.actionText, { color: theme.actionText }]}>
                {state.isExpanded
                  ? "收起回复"
                  : `查看回复(${comment.reply_count})`}
              </Text>
            </TouchableOpacity>
          )}
          <LikeButton
            count={comment.likes_count}
            liked={comment.is_liked}
            size={14}
            onToggle={() => onLike(comment)}
          />
        </View>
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
                  onLike={(r) => onLike(r, r.root_comment_id)}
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
    padding: 12,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
  },
  contentContainer: {
    flex: 1,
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
