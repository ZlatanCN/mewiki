import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
  ActivityIndicator,
  Dimensions,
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
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { ImagePicker, useMessage } from "@/components/ui";
import { UPLOAD_AVATAR_MODAL_THEME } from "@/constants/theme";
import { useUpdateUserAvatar } from "@/hooks/user";
import { UploadImageForm, uploadImageSchema } from "@/lib/validations";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SHEET_OFFSCREEN = 1000;

type AvatarUploadModalProps = {
  visible: boolean;
  onClose: () => void;
  defaultAvatarUrl?: string;
};

const AvatarUploadModal = ({
  visible,
  onClose,
  defaultAvatarUrl,
}: AvatarUploadModalProps) => {
  const message = useMessage();
  const uploadMutation = useUpdateUserAvatar();
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    isSubmitting: false,
  });
  const translateY = useSharedValue(SHEET_OFFSCREEN);
  const overlayOpacity = useSharedValue(0);
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadImageForm>({
    resolver: zodResolver(uploadImageSchema),
    defaultValues: defaultAvatarUrl
      ? {
          image: {
            uri: defaultAvatarUrl,
            type: "image/webp",
            size: 0,
            width: 512,
            height: 512,
          },
        }
      : undefined,
  });

  const theme =
    colorScheme === "dark"
      ? UPLOAD_AVATAR_MODAL_THEME.dark
      : UPLOAD_AVATAR_MODAL_THEME.light;

  const finishClose = () => {
    onClose();
  };

  const closeWithAnimation = () => {
    if (state.isSubmitting || uploadMutation.isPending) return;

    translateY.value = withTiming(
      SHEET_OFFSCREEN,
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

    overlayOpacity.value = withTiming(0, { duration: 200 });
  };

  const onConfirm = async (data: UploadImageForm) => {
    if (state.isSubmitting || uploadMutation.isPending) return;

    if (data.image.uri === defaultAvatarUrl) {
      closeWithAnimation();
      return;
    }

    setState((prev) => ({ ...prev, isSubmitting: true }));

    await notificationAsync(NotificationFeedbackType.Success);

    uploadMutation.mutate(
      {
        fileUri: data.image.uri,
        fileSize: data.image.size,
        width: data.image.width,
        height: data.image.height,
      },
      {
        onSuccess: () => {
          message.success("头像更换成功");

          setState((prev) => ({ ...prev, isSubmitting: false }));
          reset();
          closeWithAnimation();
        },
        onError: (error: any) => {
          message.error(error?.message || "上传失败，请重试");

          setState((prev) => ({ ...prev, isSubmitting: false }));
        },
      },
    );
  };

  useEffect(() => {
    if (visible) {
      reset();
      Keyboard.dismiss();

      translateY.value = SHEET_OFFSCREEN;
      overlayOpacity.value = 0;

      translateY.value = withTiming(0, {
        duration: 280,
        easing: Easing.out(Easing.cubic),
      });

      overlayOpacity.value = withTiming(1, { duration: 250 });
    }
  }, [visible, reset, translateY, overlayOpacity]);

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
                  更换头像
                </Text>
                <Text
                  style={[styles.subtitle, { color: theme.inputPlaceholder }]}
                >
                  选择一张新照片作为头像
                </Text>
              </View>

              <View style={styles.inputWrapper}>
                <Controller
                  control={control}
                  name="image"
                  render={({ field: { onChange, value } }) => (
                    <ImagePicker
                      borderRadius={20}
                      disabled={state.isSubmitting}
                      hasError={!!errors.image}
                      height={SCREEN_WIDTH - 48}
                      placeholderSubtitle="支持高质量图片，最大 10MB"
                      placeholderTitle="点击上传照片"
                      rePickText="重选"
                      value={value}
                      onChange={onChange}
                    />
                  )}
                />

                {errors.image && (
                  <Text
                    style={[
                      styles.errorText,
                      { color: theme.inputBorderError },
                    ]}
                  >
                    {errors.image.message}
                  </Text>
                )}
              </View>

              <View style={styles.footer}>
                <TouchableOpacity
                  disabled={state.isSubmitting}
                  style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                  onPress={closeWithAnimation}
                >
                  <Text style={[styles.btnText, { color: theme.cancelText }]}>
                    取消
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={state.isSubmitting}
                  style={[
                    styles.btn,
                    styles.confirmBtn,
                    {
                      backgroundColor: state.isSubmitting
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                    },
                  ]}
                  onPress={handleSubmit(onConfirm)}
                >
                  {state.isSubmitting ? (
                    <ActivityIndicator color={theme.confirmText} />
                  ) : (
                    <Text
                      style={[styles.btnText, { color: theme.confirmText }]}
                    >
                      立即上传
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
    borderRadius: 16,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 16,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  confirmBtn: { flex: 2 },
  container: { width: "100%" },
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
    bottom: -18,
    fontSize: 12,
    fontWeight: "500",
    left: 8,
    position: "absolute",
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  fullscreen: { flex: 1, justifyContent: "flex-end" },
  header: { alignItems: "center", marginBottom: 24 },
  inputWrapper: { position: "relative" },
  overlay: { flex: 1 },
  subtitle: { fontSize: 13, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { AvatarUploadModal };
