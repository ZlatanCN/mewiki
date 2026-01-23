import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import { Comment } from "@/types/comment";
import { REPLY_ITEM_THEME } from "@/constants/theme";
import { LikeButton } from "@/components/ui/like-button";

type ReplyItemProps = {
  reply: Comment;
  onReply: (comment: Comment) => void;
  onLike: (comment: Comment, rootCommentId?: string | null) => void;
};

const ReplyItem = ({ reply, onReply, onLike }: ReplyItemProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? REPLY_ITEM_THEME.dark : REPLY_ITEM_THEME.light;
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
            <Text style={[styles.atMention, { color: theme.atMention }]}>
              @{reply.reply_to_user?.name}
            </Text>
            ：{reply.content}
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
          <LikeButton
            count={reply.likes_count}
            liked={reply.is_liked}
            size={14}
            onToggle={() => onLike(reply, reply.root_comment_id)}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  replyItem: {
    flexDirection: "row",
    gap: 6,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  contentContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 2,
  },
  content: {
    fontSize: 13,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    marginTop: 4,
    gap: 12,
  },
  time: {
    fontSize: 11,
  },
  actionText: {
    fontSize: 11,
  },
  atMention: {},
});

export { ReplyItem };
