import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
  Keyboard,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useMessage } from "../ui";
import { createTagSchema, CreateTagForm } from "@/lib/validations";
import { ADD_TAG_MODAL_THEME } from "@/constants/theme";
import { useAddTag } from "@/hooks/cat";

type AddTagModalProps = {
  catId: string;
  visible: boolean;
  onClose: () => void;
};

const AddTagModal = ({ visible, onClose, catId }: AddTagModalProps) => {
  const message = useMessage();
  const addTagMutation = useAddTag(catId);
  const colorScheme = useColorScheme();
  const inputRef = useRef<TextInput>(null);
  const translateY = useSharedValue(1000);
  const overlayOpacity = useSharedValue(0);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTagForm>({
    resolver: zodResolver(createTagSchema),
    defaultValues: { name: "" },
    mode: "onChange",
  });
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const theme =
    colorScheme === "dark"
      ? ADD_TAG_MODAL_THEME.dark
      : ADD_TAG_MODAL_THEME.light;

  // ===== 关闭动画 =====
  const finishClose = () => {
    onClose();
  };

  const closeWithAnimation = () => {
    translateY.value = withTiming(
      1000,
      {
        duration: 220,
        easing: Easing.in(Easing.cubic),
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(finishClose);
        }
      },
    );

    overlayOpacity.value = withTiming(0, {
      duration: 200,
    });
  };

  const onConfirm = async (data: CreateTagForm) => {
    await notificationAsync(NotificationFeedbackType.Success);

    addTagMutation.mutate(data.name, {
      onSuccess: () => {
        closeWithAnimation();
        message.success("标签添加成功");
      },
      onError: (error: any) => {
        message.error(error.message || "添加失败");
      },
    });
  };

  useEffect(() => {
    if (visible) {
      reset();
      Keyboard.dismiss();

      translateY.value = 1000;
      overlayOpacity.value = 0;

      translateY.value = withTiming(0, {
        duration: 280,
        easing: Easing.out(Easing.cubic),
      });

      overlayOpacity.value = withTiming(1, {
        duration: 250,
      });

      // 等动画稳定后再 focus（避免键盘推挤动画冲突）
      const focusTimer = setTimeout(() => {
        inputRef.current?.focus();
      }, 280);

      return () => clearTimeout(focusTimer);
    }
  }, [visible, reset, overlayOpacity, translateY]);

  return (
    <Modal
      hardwareAccelerated
      statusBarTranslucent
      transparent
      animationType="none"
      visible={visible}
      onRequestClose={closeWithAnimation}
    >
      <View style={styles.fullscreen}>
        {/* 遮罩 */}
        <Pressable style={StyleSheet.absoluteFill} onPress={closeWithAnimation}>
          <Animated.View
            style={[
              styles.overlay,
              { backgroundColor: theme.overlay },
              overlayStyle,
            ]}
          />
        </Pressable>

        {/* Bottom Sheet */}
        <KeyboardAvoidingView behavior="padding" style={styles.container}>
          <Animated.View
            style={[
              styles.content,
              { backgroundColor: theme.background },
              sheetStyle,
            ]}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View
                style={[
                  styles.dragHandle,
                  { backgroundColor: theme.inputPlaceholder + "4D" },
                ]}
              />

              <View style={styles.header}>
                <Text style={[styles.title, { color: theme.title }]}>
                  新增标签
                </Text>
              </View>

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <TextInput
                      editable={!addTagMutation.isPending}
                      maxLength={10}
                      placeholder="例如：话唠、亲人、干饭王"
                      placeholderTextColor={theme.inputPlaceholder}
                      ref={inputRef}
                      returnKeyType="done"
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackground,
                          color: theme.inputText,
                        },
                        errors.name && {
                          borderColor: theme.inputBorderError,
                          borderWidth: 1,
                        },
                      ]}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      onSubmitEditing={handleSubmit(onConfirm)}
                    />
                    {errors.name && (
                      <Text
                        style={[styles.errorText, { color: theme.errorText }]}
                      >
                        {errors.name.message}
                      </Text>
                    )}
                  </View>
                )}
              />

              <View style={styles.footer}>
                <TouchableOpacity
                  disabled={addTagMutation.isPending}
                  style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                  onPress={closeWithAnimation}
                >
                  <Text style={[styles.btnText, { color: theme.cancelText }]}>
                    取消
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={addTagMutation.isPending}
                  style={[
                    styles.btn,
                    styles.confirmBtn,
                    {
                      backgroundColor: addTagMutation.isPending
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                    },
                  ]}
                  onPress={handleSubmit(onConfirm)}
                >
                  {addTagMutation.isPending ? (
                    <ActivityIndicator color={theme.confirmText} />
                  ) : (
                    <Text
                      style={[styles.btnText, { color: theme.confirmText }]}
                    >
                      确定
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  btn: {
    alignItems: "center",
    borderRadius: 14,
    flex: 1,
    padding: 16,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "600",
  },
  confirmBtn: {
    flex: 2,
  },
  container: {
    width: "100%",
  },
  content: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 20,
    width: 36,
  },
  errorText: {
    fontSize: 12,
    marginLeft: 4,
    marginTop: 4,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  fullscreen: {
    flex: 1,
    justifyContent: "flex-end",
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  input: {
    borderRadius: 12,
    fontSize: 16,
    padding: 16,
  },
  overlay: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
  },
});

export { AddTagModal };
