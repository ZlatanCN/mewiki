import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import { LikeButton, useMessage } from "../ui";
import { CommentWithStats } from "@/types/comment";
import { REPLY_ITEM_THEME } from "@/constants/theme";
import { useReplyLike } from "@/hooks/comment";
import { User } from "@/types/user";

type ReplyItemProps = {
  reply: CommentWithStats;
  rootCommentId: string;
  onReply: (comment: CommentWithStats) => void;
};

const ReplyItem = ({ reply, rootCommentId, onReply }: ReplyItemProps) => {
  const colorScheme = useColorScheme();
  const replyLikeMutation = useReplyLike();
  const message = useMessage();

  const theme =
    colorScheme === "dark" ? REPLY_ITEM_THEME.dark : REPLY_ITEM_THEME.light;
  const user = reply.user_info as User;
  const replyTo = reply.reply_to_user as User;

  const handleLike = async () => {
    try {
      await replyLikeMutation.mutateAsync({
        commentId: reply.id,
        rootCommentId,
      });
    } catch (error) {
      console.error("replyLikeMutation", error);
      message.error("操作失败，请重试");
    }
  };

  return (
    <View style={[styles.replyItem]}>
      {user?.avatar_url ? (
        <Image
          source={{ uri: user.avatar_url }}
          style={styles.avatar}
          transition={300}
        />
      ) : (
        <Ionicons
          color={theme.iconHighlight}
          name="paw"
          size={28}
          style={styles.avatar}
        />
      )}
      <View style={styles.contentContainer}>
        <TouchableOpacity activeOpacity={0.6} onPress={() => onReply(reply)}>
          <Text style={[styles.userName, { color: theme.content }]}>
            {user.name ?? "匿名用户"}
          </Text>
          <Text style={[styles.content, { color: theme.content }]}>
            {/* 直接根据 reply_to_user 是否存在来渲染前缀 */}
            {replyTo && (
              <>
                <Text style={{ color: theme.time }}>回复 </Text>
                <Text style={[styles.atMention, { color: theme.atMention }]}>
                  @{replyTo.name}
                </Text>
                <Text>：</Text>
              </>
            )}
            {reply.content}
          </Text>
        </TouchableOpacity>
        <View style={styles.metaRow}>
          <Text style={[styles.time, { color: theme.time }]}>
            {formatDistanceToNow(new Date(reply.created_at), {
              addSuffix: true,
              locale: zhCN,
            })}
          </Text>
          <LikeButton
            count={reply.likes_count}
            liked={reply.is_liked}
            size={14}
            onToggle={handleLike}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  atMention: {},
  avatar: {
    borderRadius: 14,
    height: 28,
    width: 28,
  },
  content: {
    fontSize: 13,
    lineHeight: 18,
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
  replyItem: {
    flexDirection: "row",
    gap: 6,
  },
  time: {
    fontSize: 11,
  },
  userName: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 2,
  },
});

export { ReplyItem };
