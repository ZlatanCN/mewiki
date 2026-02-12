import {
  useColorScheme,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMessage } from "../ui";
import { COMMENT_INPUT_THEME } from "@/constants/theme";
import { CreateCommentForm, createCommentSchema } from "@/lib/validations";
import { useAddComment } from "@/hooks/comment";
import { CommentWithStats } from "@/types/comment";
import { UserWithStats } from "@/types/user";

type CommentInputProps = {
  catId: string;
  replyingTo?: CommentWithStats | null;
  onSuccess?: () => void;
  onCancel?: () => void;
};

const CommentInput = ({
  catId,
  replyingTo = null,
  onSuccess,
  onCancel,
}: CommentInputProps) => {
  const colorScheme = useColorScheme();
  const message = useMessage();
  const localRef = useRef<TextInput>(null);
  const addCommentMutation = useAddComment(catId);
  const { control, handleSubmit, reset, watch } = useForm<CreateCommentForm>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: {
      content: "",
    },
  });

  const replyingToName =
    replyingTo == null ? "" : (replyingTo.user_info as UserWithStats).name;
  const contentValue = watch("content");
  const theme =
    colorScheme === "dark"
      ? COMMENT_INPUT_THEME.dark
      : COMMENT_INPUT_THEME.light;

  const handleCancelReply = () => {
    reset({ content: "" });
    Keyboard.dismiss();
    localRef.current?.blur();
    onCancel?.();
  };

  const onSubmit = async (values: CreateCommentForm) => {
    try {
      await addCommentMutation.mutateAsync({
        content: values.content,
        parentId: replyingTo?.id,
        rootId: replyingTo?.root_comment_id || replyingTo?.id,
      });

      handleCancelReply();
      onSuccess?.();
      message.success(replyingTo ? "回复成功" : "评论成功");
    } catch {
      message.error("发送失败，请重试");
    }
  };

  useKeyboardHandler({
    onStart: (e) => {
      "worklet";
      const willKeyboardDismiss = e.progress === 0;
      if (willKeyboardDismiss) {
        scheduleOnRN(handleCancelReply);
      }
    },
  });

  useEffect(() => {
    if (replyingToName) {
      localRef.current?.focus();
    }
  }, [replyingToName]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.container, borderTopColor: theme.inputBorder },
      ]}
    >
      <View style={styles.inputRow}>
        <Controller
          control={control}
          name="content"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput
              editable={!addCommentMutation.isPending}
              multiline={true}
              placeholder={
                replyingToName ? `回复@${replyingToName}` : "说点什么..."
              }
              placeholderTextColor={theme.subtitle}
              ref={localRef}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  backgroundColor: theme.inputBackground,
                },
              ]}
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
            />
          )}
        />
        <TouchableOpacity
          disabled={addCommentMutation.isPending || !contentValue?.trim()}
          style={[
            styles.sendButton,
            {
              backgroundColor: contentValue?.trim()
                ? theme.sendButton
                : theme.sendButtonDisabled,
            },
          ]}
          onPress={handleSubmit(onSubmit)}
        >
          {addCommentMutation.isPending ? (
            <ActivityIndicator color={theme.loadingIndicator} size="small" />
          ) : (
            <Ionicons color={theme.sendIcon} name="send" size={18} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  inputRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 10,
  },
  sendButton: {
    alignItems: "center",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  textInput: {
    borderRadius: 18,
    flex: 1,
    fontSize: 14,
    maxHeight: 100,
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});

export { CommentInput };
