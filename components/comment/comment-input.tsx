import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardController,
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMessage } from "../ui";
import { CreateCommentForm, createCommentSchema } from "@/lib/validations";
import { useAddComment } from "@/hooks/comment";
import { CommentWithStats } from "@/types/comment";
import { UserWithStats } from "@/types/user";
import { useTheme } from "@/contexts";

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
  const { theme } = useTheme();
  const inputTheme = theme.commentInput;
  const message = useMessage();
  const localRef = useRef<TextInput>(null);
  const isFocused = useSharedValue(false);
  const { height } = useReanimatedKeyboardAnimation();
  const addCommentMutation = useAddComment(catId);
  const { control, handleSubmit, reset, watch } = useForm<CreateCommentForm>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: {
      content: "",
    },
  });
  const animatedStyle = useAnimatedStyle(() => {
    const translateY = isFocused.value ? height.value : 0;
    return {
      transform: [
        {
          translateY: withSpring(translateY, {
            damping: 50,
            stiffness: 500,
            mass: 2,
          }),
        },
      ],
    };
  });

  const replyingToName =
    replyingTo == null ? "" : (replyingTo.user_info as UserWithStats).name;
  const contentValue = watch("content");

  const handleCancelReply = async () => {
    reset({ content: "" });
    await KeyboardController.dismiss();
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
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: inputTheme.container,
          borderTopColor: inputTheme.inputBorder,
        },
        animatedStyle,
      ]}
    >
      <View style={styles.inputRow}>
        <Controller
          control={control}
          name="content"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput
              editable={!addCommentMutation.isPending}
              enterKeyHint="send"
              placeholder={
                replyingToName ? `回复@${replyingToName}` : "说点什么..."
              }
              placeholderTextColor={inputTheme.subtitle}
              ref={localRef}
              returnKeyType="send"
              style={[
                styles.textInput,
                {
                  color: inputTheme.text,
                  backgroundColor: inputTheme.inputBackground,
                },
              ]}
              submitBehavior="submit"
              value={value}
              onBlur={() => {
                onBlur();
                isFocused.value = false;
              }}
              onChangeText={onChange}
              onFocus={() => {
                isFocused.value = true;
              }}
              onSubmitEditing={handleSubmit(onSubmit)}
            />
          )}
        />
        <TouchableOpacity
          disabled={addCommentMutation.isPending || !contentValue?.trim()}
          style={[
            styles.sendButton,
            {
              backgroundColor: contentValue?.trim()
                ? inputTheme.sendButton
                : inputTheme.sendButtonDisabled,
            },
          ]}
          onPress={handleSubmit(onSubmit)}
        >
          {addCommentMutation.isPending ? (
            <ActivityIndicator
              color={inputTheme.loadingIndicator}
              size="small"
            />
          ) : (
            <Ionicons color={inputTheme.sendIcon} name="send" size={18} />
          )}
        </TouchableOpacity>
      </View>
    </Animated.View>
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
