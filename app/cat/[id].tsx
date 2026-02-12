import { useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  KeyboardAvoidingView,
  KeyboardController,
} from "react-native-keyboard-controller";
import { selectionAsync } from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useMessage } from "@/components/ui/message";
import { CreateCommentForm, createCommentSchema } from "@/lib/validations";
import { CAT_DETAIL_THEME } from "@/constants/theme";
import { CommentWithStats } from "@/types/comment";
import { CatImageCarousel } from "@/components/cat/cat-image-carousel";
import { TagItem } from "@/components/cat/tag-item";
import { EditableText } from "@/components/cat/editable-text";
import { CommentItem } from "@/components/comment/comment-item";
import { CommentInput } from "@/components/comment/comment-input";
import { LikeButton } from "@/components/ui/like-button";
import { useCat, useCatLike, useDeleteCatTag, useUpdateCat } from "@/hooks/cat";
import { CatImage } from "@/types/cat";
import { Tag } from "@/types/tag";
import { useAddComment, useCommentLike, useComments } from "@/hooks/comment";
import { UserWithStats } from "@/types/user";
import { AddTagModal } from "@/components/cat/add-tag-modal";
import { ExpandableTagList } from "@/components/cat/expandable-tag-list";
import { EditableAttribute } from "@/components/cat/editable-attribute";
import { CatImageUploadModal } from "@/components/cat/cat-image-upload-modal";

type CatDetailPageState = {
  replyingTo: CommentWithStats | null;
  openAddTagModal: boolean;
  tagEditMode: boolean;
  openUploadModal: boolean;
};

const CatDetailPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState<CatDetailPageState>({
    replyingTo: null,
    openAddTagModal: false,
    tagEditMode: false,
    openUploadModal: false,
  });
  const deleteTagMutation = useDeleteCatTag(id);
  const { data: cat, isLoading: catLoading } = useCat(id);
  const { data: comments } = useComments(id);
  const addCommentMutation = useAddComment(id);
  const toggleLikeMutation = useCatLike(id);
  const toggleCommentLikeMutation = useCommentLike(id);
  const { handleSubmit, setValue, reset, watch } = useForm<CreateCommentForm>({
    resolver: zodResolver(createCommentSchema),
  });
  const updateCatMutation = useUpdateCat(id);

  const replyingToName = (
    state.replyingTo?.user_info as unknown as UserWithStats
  )?.name;
  const colors =
    colorScheme === "dark" ? CAT_DETAIL_THEME.dark : CAT_DETAIL_THEME.light;
  const contentValue = watch("content");

  const onSubmit = async (values: CreateCommentForm) => {
    try {
      await addCommentMutation.mutateAsync({
        content: values.content,
        parentId: state.replyingTo?.id,
        rootId: state.replyingTo?.root_comment_id || state.replyingTo?.id,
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

  const handleReply = (comment: CommentWithStats) => {
    setState((prevState) => ({
      ...prevState,
      replyingTo: comment,
    }));
    setValue("parent_id", comment.id);
  };

  const handleLike = () => {
    toggleLikeMutation.mutate();
  };

  const handleCommentLike = async (
    comment: CommentWithStats,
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
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => {
          if (state.tagEditMode) {
            setState((prevState) => ({ ...prevState, tagEditMode: false }));
          }
        }}
      >
        {/* 图片轮播 */}
        <CatImageCarousel images={cat.cover_images as unknown as CatImage[]} />

        {/* 猫咪信息 */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          {/* 名字与点赞 */}
          <View style={styles.nameRow}>
            <EditableText
              isPending={updateCatMutation.isPending}
              textStyle={{
                fontSize: 24,
                fontWeight: "bold",
              }}
              value={cat.name}
              onUpdate={(newValue) =>
                updateCatMutation.mutate(
                  { name: newValue },
                  {
                    onSuccess: () => {
                      message.success("更新名称成功");
                    },
                  },
                )
              }
            />
            <LikeButton
              count={cat.likes_count}
              liked={cat.is_liked}
              size={24}
              onToggle={handleLike}
            />
          </View>

          {/* 位置 */}
          <EditableText
            icon="location-outline"
            isPending={updateCatMutation.isPending}
            value={cat.location_name}
            onUpdate={(newValue) =>
              updateCatMutation.mutate(
                { location_name: newValue },
                {
                  onSuccess: () => {
                    message.success("更新位置成功");
                  },
                },
              )
            }
          />

          {/* 描述 */}
          <EditableText
            multiline
            isPending={updateCatMutation.isPending}
            placeholder="添加猫咪的故事、性格说明..."
            value={cat.description || ""}
            onUpdate={(newValue) =>
              updateCatMutation.mutate(
                { description: newValue },
                {
                  onSuccess: () => {
                    message.success("更新描述成功");
                  },
                },
              )
            }
          />

          {/* 基础属性 */}
          <View style={styles.attributesRow}>
            <EditableAttribute
              field="status"
              value={cat.status}
              onUpdate={(payload) =>
                updateCatMutation.mutate(payload, {
                  onSuccess: () => {
                    message.success("更新状态成功");
                  },
                })
              }
            />
            <EditableAttribute
              field="breed"
              value={cat.breed}
              onUpdate={(payload) =>
                updateCatMutation.mutate(payload, {
                  onSuccess: () => message.success("更新品种成功"),
                })
              }
            />
            <EditableAttribute
              field="gender"
              value={cat.gender}
              onUpdate={(payload) =>
                updateCatMutation.mutate(payload, {
                  onSuccess: () => {
                    message.success("更新性别成功");
                  },
                })
              }
            />
            <EditableAttribute
              field="is_neutered"
              value={cat.is_neutered}
              onUpdate={(payload) =>
                updateCatMutation.mutate(payload, {
                  onSuccess: () => {
                    message.success("更新绝育状态成功");
                  },
                })
              }
            />
          </View>

          {/* 标签 */}
          <ExpandableTagList>
            {(cat.tags as unknown as Tag[])?.map((tag) => (
              <TagItem
                isEditing={state.tagEditMode}
                key={tag.id}
                tag={tag}
                onDelete={(tagId) => deleteTagMutation.mutate({ tagId })}
                onLongPress={() => {
                  setState((prevState) => ({
                    ...prevState,
                    tagEditMode: true,
                  }));
                }}
              />
            ))}
            <TagItem
              tag={{
                name: "+ 添加标签",
                id: "添加标签",
                color: colors.addTag,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }}
              onPress={async () => {
                await selectionAsync();
                Keyboard.dismiss();
                setState((prevState) => ({
                  ...prevState,
                  tagEditMode: false,
                  openAddTagModal: true,
                }));
              }}
            />
          </ExpandableTagList>

          {/* 添加照片 */}
          <TouchableOpacity
            style={[styles.addPhotoButton, { borderColor: colors.photoBorder }]}
            onPress={() =>
              setState((prev) => ({ ...prev, openUploadModal: true }))
            }
          >
            <Ionicons
              color={colors.sendButton}
              name="camera-outline"
              size={20}
            />
            <Text style={[styles.addPhotoText, { color: colors.sendButton }]}>
              添加照片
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
            comments.map((comment: CommentWithStats) => (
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

      {/* 评论输入框 */}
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

      <AddTagModal
        catId={id}
        visible={state.openAddTagModal}
        onClose={() =>
          setState((prev) => ({ ...prev, openAddTagModal: false }))
        }
      />

      <CatImageUploadModal
        catId={id}
        visible={state.openUploadModal}
        onClose={() =>
          setState((prev) => ({ ...prev, openUploadModal: false }))
        }
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  addPhotoButton: {
    alignItems: "center",
    borderRadius: 12,
    borderStyle: "dashed",
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addPhotoText: {
    fontSize: 14,
    fontWeight: "600",
  },
  attributesRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  commentsSection: {
    paddingBottom: 16,
  },
  addPhotoButton: {
    alignItems: "center",
    borderRadius: 12,
    borderStyle: "dashed",
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addPhotoText: {
    fontSize: 14,
    fontWeight: "600",
  },
  attributesRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  catName: {
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 28,
  },
  commentsSection: {
    paddingBottom: 16,
  },
  container: {
    flex: 1,
  },
  emptyContainer: {

  emptyContainer: {
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
  },
  errorContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
  },
  infoSection: {
    marginBottom: 8,
    padding: 20,
  },
  loadingContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  nameRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  nameRowLeft: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: 10,
  },
  sectionHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
});

export default CatDetailPage;
