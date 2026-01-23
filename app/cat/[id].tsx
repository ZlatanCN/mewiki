import { useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardAvoidingView,
  KeyboardController,
} from "react-native-keyboard-controller";
import { useMessage } from "@/components/ui/message";
import {
  useAddComment,
  useCat,
  useCatLike,
  useComments,
  useReplyName,
  useCommentLike,
} from "@/hooks";
import { CommentForm, commentSchema } from "@/lib/validations";
import { CAT_DETAIL_THEME } from "@/constants/theme";
import { Comment } from "@/types/comment";
import { CatImageCarousel } from "@/components/cat/cat-image-carousel";
import { StatusBadge } from "@/components/cat/status-badge";
import { CommentItem } from "@/components/comment/comment-item";
import { CommentInput } from "@/components/comment/comment-input";
import { LikeButton } from "@/components/ui/like-button";

type CatDetailPageState = {
  replyingTo: string | null;
};

const CatDetailPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState<CatDetailPageState>({
    replyingTo: null,
  });
  const { data: cat, isLoading: catLoading } = useCat(id);
  const {
    data: comments,
    isLoading: commentsLoading,
    refetch: refetchComments,
  } = useComments(id);
  const addCommentMutation = useAddComment();
  const toggleLikeMutation = useCatLike(id);
  const toggleCommentLikeMutation = useCommentLike(id);
  const { handleSubmit, setValue, reset, watch } = useForm<CommentForm>({
    resolver: zodResolver(commentSchema),
  });
  const replyingToName = useReplyName(state.replyingTo, comments ?? []);

  const colors =
    colorScheme === "dark" ? CAT_DETAIL_THEME.dark : CAT_DETAIL_THEME.light;
  const contentValue = watch("content");

  const onSubmit = async (values: CommentForm) => {
    try {
      await addCommentMutation.mutateAsync({
        catId: id,
        form: {
          ...values,
          parent_id: state.replyingTo ?? undefined,
        },
      });
      await KeyboardController.dismiss();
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
  };

  const handleLike = () => {
    toggleLikeMutation.mutate();
  };

  const handleCommentLike = async (
    comment: Comment,
    rootCommentId?: string | null,
  ) => {
    try {
      await toggleCommentLikeMutation.mutateAsync({
        commentId: comment.id,
        rootCommentId,
      });
    } catch {
      message.error("操作失败，请重试");
    }
  };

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
          {/* 名字行：名字 + 状态 + 点赞按钮 */}
          <View style={styles.nameRow}>
            <View style={styles.nameRowLeft}>
              <Text style={[styles.catName, { color: colors.text }]}>
                {cat.name}
              </Text>
              <StatusBadge size="large" status={cat.status} />
            </View>
            <LikeButton
              count={cat.likes_count}
              liked={cat.is_liked}
              size={24}
              onToggle={handleLike}
            />
          </View>

          {/* 位置 */}
          <View style={styles.locationRow}>
            <Ionicons
              color={colors.locationIcon}
              name="location-outline"
              size={16}
            />
            <Text style={[styles.locationText, { color: colors.subtitle }]}>
              {cat.location_name}
            </Text>
          </View>

          {/* 标签 */}
          {cat.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {cat.tags.map((tag) => (
                <View
                  key={tag.id}
                  style={[styles.tag, { backgroundColor: tag.color + "20" }]}
                >
                  <Text style={[styles.tagText, { color: tag.color }]}>
                    {tag.name}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 描述 */}
          {cat.description && (
            <Text style={[styles.description, { color: colors.text }]}>
              {cat.description}
            </Text>
          )}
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
      <CommentInput
        isPending={addCommentMutation.isPending}
        replyingToName={replyingToName}
        value={contentValue ?? ""}
        onCancelReply={() => {
          setState((prev) => ({ ...prev, replyingTo: null }));
          setValue("parent_id", undefined);
        }}
        onChangeText={(text) => setValue("content", text)}
        onSubmit={handleSubmit(onSubmit)}
      />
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
    padding: 20,
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nameRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  catName: {
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 28,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    gap: 6,
  },
  locationText: {
    fontSize: 15,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    marginTop: 16,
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
});

export default CatDetailPage;
