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
import { CommentWithStats } from "@/types/comment";
import { REPLY_ITEM_THEME } from "@/constants/theme";
import { LikeButton } from "@/components/ui/like-button";

type ReplyItemProps = {
  reply: CommentWithStats;
  onReply: (comment: CommentWithStats) => void;
  onLike: (comment: CommentWithStats, rootCommentId?: string | null) => void;
};

const ReplyItem = ({ reply, onReply, onLike }: ReplyItemProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? REPLY_ITEM_THEME.dark : REPLY_ITEM_THEME.light;
  const user = reply.user_info as any;
  const replyTo = reply.reply_to_user as any;

  return (
    <View style={styles.replyItem}>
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
