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
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePicker, useMessage } from "@/components/ui";
import { UPLOAD_AVATAR_MODAL_THEME } from "@/constants/theme";
import { useUpdateUserAvatar } from "@/hooks/user";
import { UploadImageForm, uploadImageSchema } from "@/lib/validations";

const SCREEN_WIDTH = Dimensions.get("window").width;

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
            type: "image/jpeg",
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

  const onConfirm = async (data: UploadImageForm) => {
    if (data.image.uri === defaultAvatarUrl) {
      handleClose();
      return;
    }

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
          handleClose();
        },
        onError: (error: any) => {
          message.error(error.message || "上传失败，请重试");
        },
      },
    );
  };

  const handleClose = () => {
    if (!uploadMutation.isPending) {
      reset();
      onClose();
    }
  };

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="none"
      visible={visible}
      onRequestClose={handleClose}
    >
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
      >
        <Pressable style={[styles.overlay]} onPress={handleClose}>
          <KeyboardAvoidingView behavior={"padding"} style={styles.container}>
            <Animated.View
              entering={SlideInDown.springify()
                .damping(15)
                .stiffness(120)
                .duration(250)}
              exiting={SlideOutDown.duration(200)}
              style={[styles.content, { backgroundColor: theme.background }]}
              onTouchStart={(e) => e.stopPropagation()}
            >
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
                  name={"image"}
                  render={({ field: { onChange, value } }) => (
                    <ImagePicker
                      borderRadius={20}
                      disabled={uploadMutation.isPending}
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
                  disabled={uploadMutation.isPending}
                  style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                  onPress={handleClose}
                >
                  <Text style={[styles.btnText, { color: theme.cancelText }]}>
                    取消
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={uploadMutation.isPending}
                  style={[
                    styles.btn,
                    styles.confirmBtn,
                    {
                      backgroundColor: uploadMutation.isPending
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                    },
                  ]}
                  onPress={handleSubmit(onConfirm)}
                >
                  <Text style={[styles.btnText, { color: theme.confirmText }]}>
                    {uploadMutation.isPending ? (
                      <ActivityIndicator color={theme.confirmText} />
                    ) : (
                      "立即上传"
                    )}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </Pressable>
      </Animated.View>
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
  header: { alignItems: "center", marginBottom: 24 },
  inputWrapper: {
    position: "relative",
  },
  overlay: { flex: 1, justifyContent: "flex-end" },
  subtitle: { fontSize: 13, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { AvatarUploadModal };
