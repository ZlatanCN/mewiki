import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMessage } from "@/components/ui/message";
import { CAT_IMAGE_UPLOAD_MODAL_THEME } from "@/constants/theme";
import { useUploadCatImage } from "@/hooks/cat";
import { ImagePicker } from "@/components/ui/image-picker";
import { UploadImageForm, uploadImageSchema } from "@/lib/validations";

type CatImageUploadModalProps = {
  catId: string;
  visible: boolean;
  onClose: () => void;
};

const CatImageUploadModal = ({
  visible,
  onClose,
  catId,
}: CatImageUploadModalProps) => {
  const message = useMessage();
  const uploadMutation = useUploadCatImage(catId);
  const colorScheme = useColorScheme();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadImageForm>({
    resolver: zodResolver(uploadImageSchema),
  });

  const theme =
    colorScheme === "dark"
      ? CAT_IMAGE_UPLOAD_MODAL_THEME.dark
      : CAT_IMAGE_UPLOAD_MODAL_THEME.light;

  const onConfirm = async (data: UploadImageForm) => {
    await notificationAsync(NotificationFeedbackType.Success);
    uploadMutation.mutate(
      {
        catId,
        fileUri: data.image.uri,
        fileType: data.image.type,
        fileSize: data.image.size,
        width: data.image.width,
        height: data.image.height,
      },
      {
        onSuccess: () => {
          message.success("照片添加成功");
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
      animationType="slide"
      visible={visible}
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={handleClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.container}
        >
          <Pressable
            style={[styles.content, { backgroundColor: theme.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 顶部指示条 - 使用 inputPlaceholder 并添加 30% 透明度 */}
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.inputPlaceholder + "4D" },
              ]}
            />

            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                上传猫咪照片
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.inputPlaceholder }]}
              >
                记录猫咪的每一个可爱瞬间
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
                  style={[styles.errorText, { color: theme.inputBorderError }]}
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
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  header: { marginBottom: 24, alignItems: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  subtitle: { fontSize: 13, marginTop: 4 },
  imagePickerEmpty: {
    borderWidth: 2,
    borderStyle: "dashed",
  },
  inputWrapper: {
    position: "relative",
  },
  errorText: {
    position: "absolute",
    bottom: -18,
    left: 8,
    fontSize: 12,
    fontWeight: "500",
  },
  previewContainer: { width: "100%", height: "100%" },
  selectedImage: { width: "100%", height: "100%", borderRadius: 20 },
  rePickBadge: {
    position: "absolute",
    right: 12,
    top: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  rePickText: { fontSize: 11, fontWeight: "600", marginLeft: 4 },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  placeholderContainer: { alignItems: "center" },
  placeholderText: { fontSize: 16, fontWeight: "700" },
  placeholderSubtext: { fontSize: 12, marginTop: 4 },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  btn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtn: { flex: 2 },
  btnText: { fontSize: 16, fontWeight: "700" },
  loadingRow: { flexDirection: "row", alignItems: "center" },
});

export { CatImageUploadModal };
