import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  TextInput,
  useColorScheme,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Feather, Ionicons } from "@expo/vector-icons";
import {
  KeyboardAvoidingView,
  useKeyboardHandler,
} from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useMessage } from "@/components/ui/message";
import {
  useAddComment,
  useCat,
  useComments,
  useReplies,
  useToggleCatLike,
  useToggleCommentLike,
} from "@/hooks";
import { CommentForm, commentSchema } from "@/lib/validations";
import { CAT_DETAIL_THEME } from "@/constants/theme";
import { Comment } from "@/types/comment";
import { CatImageCarousel } from "@/components/cat/cat-image-carousel";
import { StatusBadge } from "@/components/cat/status-badge";
import { CommentItem } from "@/components/cat/comment-item";

type CatDetailPageState = {
  replyingTo: string | null;
  expandedComments: Set<string>;
};

const CatDetailPage = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const textInputRef = useRef<TextInput>(null);
  const [state, setState] = useState<CatDetailPageState>({
    replyingTo: null,
    expandedComments: new Set(),
  });
  const { data: cat, isLoading: catLoading } = useCat(id);
  const {
    data: comments,
    isLoading: commentsLoading,
    refetch: refetchComments,
  } = useComments(id);
  const { data: repliesMap, refetch: refetchReplies } = useReplies(
    state.expandedComments?.size > 0
      ? Array.from(state.expandedComments)[0]
      : null,
  );
  const addCommentMutation = useAddComment();
  const toggleLikeMutation = useToggleCatLike();
  const toggleCommentLikeMutation = useToggleCommentLike();
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CommentForm>({
    resolver: zodResolver(commentSchema),
  });

  const colors =
    colorScheme === "dark" ? CAT_DETAIL_THEME.dark : CAT_DETAIL_THEME.light;

  const onSubmit = async (values: CommentForm) => {
    try {
      await addCommentMutation.mutateAsync({ catId: id, form: values });
      reset({ content: "" });
      setState((prevState) => ({
        ...prevState,
        replyingTo: null,
      }));
      message.success("评论成功");
    } catch {
      message.error("评论失败，请重试");
    }
  };

  const handleReply = (comment: Comment) => {
    setState((prevState) => ({
      ...prevState,
      replyingTo: comment.id,
    }));
    setValue("parent_id", comment.id);
    textInputRef.current?.focus();
  };

  const handleLike = async () => {
    try {
      await toggleLikeMutation.mutateAsync(id);
    } catch {
      message.error("操作失败，请重试");
    }
  };

  const handleCommentLike = async (comment: Comment) => {
    try {
      await toggleCommentLikeMutation.mutateAsync(comment.id);
    } catch {
      message.error("操作失败，请重试");
    }
  };

  const toggleReplies = (commentId: string) => {
    setState((prevState) => {
      const newSet = new Set(prevState.expandedComments);

      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }

      return {
        ...prevState,
        expandedComments: newSet,
      };
    });
  };

  const handleKeyboardEnd = () => {
    setState((prevState) => ({
      ...prevState,
      replyingTo: null,
    }));
    textInputRef.current?.blur();
  };

  useKeyboardHandler(
    {
      onEnd: (e) => {
        "worklet";
        if (e.progress === 0) {
          scheduleOnRN(handleKeyboardEnd);
        }
      },
    },
    [handleKeyboardEnd],
  );

  if (catLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator color={colors.loading} size="large" />
      </View>
    );
  }

  if (!cat) {
    return (
      <View
        style={[styles.errorContainer, { backgroundColor: colors.background }]}
      >
        <Text style={[styles.errorText, { color: colors.text }]}>
          猫咪不存在
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={"padding"}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 图片轮播 */}
        <CatImageCarousel images={cat.cover_images} />

        {/* 猫咪信息 */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.nameRow}>
            <Text style={[styles.catName, { color: colors.text }]}>
              {cat.name}
            </Text>
            <StatusBadge status={cat.status} />
          </View>

          <View style={styles.locationRow}>
            <Ionicons
              color={colors.subtitle}
              name="location-outline"
              size={14}
            />
            <Text style={[styles.locationText, { color: colors.subtitle }]}>
              {cat.location_name}
            </Text>
          </View>

          {cat.description && (
            <Text style={[styles.description, { color: colors.text }]}>
              {cat.description}
            </Text>
          )}

          {cat.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {cat.tags.map(
                (tag: { id: string; name: string; color: string }) => (
                  <View
                    key={tag.id}
                    style={[styles.tag, { backgroundColor: tag.color + "20" }]}
                  >
                    <Text style={[styles.tagText, { color: tag.color }]}>
                      {tag.name}
                    </Text>
                  </View>
                ),
              )}
            </View>
          )}

          {/* 点赞按钮 */}
          <TouchableOpacity style={styles.likeButton} onPress={handleLike}>
            <Ionicons
              color={cat.is_liked ? colors.heart : colors.subtitle}
              name={cat.is_liked ? "heart" : "heart-outline"}
              size={20}
            />
            <Text style={[styles.likeCount, { color: colors.subtitle }]}>
              {cat.likes_count}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 评论列表 */}
        <View style={styles.commentsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              评论 ({comments?.length || 0})
            </Text>
          </View>

          {comments && comments.length > 0 ? (
            comments.map((comment: Comment) => (
              <CommentItem
                comment={comment}
                key={comment.id}
                replies={
                  state.expandedComments?.has(comment.id) ? repliesMap : []
                }
                onLike={handleCommentLike}
                onReply={handleReply}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                暂无评论，快来抢沙发~
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 评论输入框 - 固定在底部 */}
      <View
        style={[
          styles.inputContainer,
          { backgroundColor: colors.card, borderTopColor: colors.inputBorder },
        ]}
      >
        <View style={styles.inputRow}>
          <Controller
            control={control}
            name="content"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                multiline
                placeholder={
                  state.replyingTo ? `回复@${state.replyingTo}` : "说点什么..."
                }
                placeholderTextColor={colors.subtitle}
                ref={textInputRef}
                style={[
                  styles.textInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.inputBackground,
                  },
                ]}
                value={value}
                onBlur={() => {
                  setState((prevState) => ({
                    ...prevState,
                    replyingTo: null,
                  }));
                  onBlur();
                }}
                onChangeText={onChange}
              />
            )}
          />
          <TouchableOpacity
            disabled={addCommentMutation.isPending}
            style={[styles.sendButton, { backgroundColor: colors.sendButton }]}
            onPress={handleSubmit(onSubmit)}
          >
            {addCommentMutation.isPending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Feather color="#fff" name="send" size={18} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
  },
  infoSection: {
    padding: 16,
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  catName: {
    fontSize: 22,
    fontWeight: "bold",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  locationText: {
    fontSize: 14,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "500",
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    paddingVertical: 8,
  },
  likeCount: {
    fontSize: 14,
  },
  sectionHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  commentsSection: {
    paddingBottom: 16,
  },
  listContent: {
    paddingBottom: 80,
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  replyingHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  replyingText: {
    fontSize: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    minHeight: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default CatDetailPage;
