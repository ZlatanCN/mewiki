import { useState } from "react";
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
  Dimensions,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useMessage } from "@/components/ui/message";
import { CAT_IMAGE_UPLOAD_MODAL_THEME } from "@/constants/theme";
import { useUploadCatImage } from "@/hooks/cat";
import { ImagePicker } from "@/components/ui/image-picker";

type CatImageUploadModalProps = {
  catId: string;
  visible: boolean;
  onClose: () => void;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const CatImageUploadModal = ({
  visible,
  onClose,
  catId,
}: CatImageUploadModalProps) => {
  const message = useMessage();
  const uploadMutation = useUploadCatImage(catId);
  const colorScheme = useColorScheme();
  const [state, setState] = useState<{
    selectedImage: {
      uri: string;
      type: string;
      size: number;
      width: number;
      height: number;
    } | null;
  }>({
    selectedImage: null,
  });

  const theme =
    colorScheme === "dark"
      ? CAT_IMAGE_UPLOAD_MODAL_THEME.dark
      : CAT_IMAGE_UPLOAD_MODAL_THEME.light;

  const onConfirm = async () => {
    if (!state.selectedImage) return;

    await notificationAsync(NotificationFeedbackType.Success);

    uploadMutation.mutate(
      {
        catId,
        fileUri: state.selectedImage.uri,
        fileType: state.selectedImage.type,
        fileSize: state.selectedImage.size,
        width: state.selectedImage.width,
        height: state.selectedImage.height,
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
      onClose();
      // 使用延时清空状态，避免动画过程中图片突然消失 (Layout Animation)
      setTimeout(() => {
        setState({ selectedImage: null });
      }, 300);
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

            <ImagePicker
              borderRadius={20}
              disabled={uploadMutation.isPending}
              placeholderSubtitle="支持高质量图片，最大 10MB"
              placeholderTitle="点击上传照片"
              rePickText="重选"
              value={state.selectedImage}
              onChange={(image) => {
                setState((prevState) => ({
                  ...prevState,
                  selectedImage: image,
                }));
              }}
            />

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
                disabled={!state.selectedImage || uploadMutation.isPending}
                style={[
                  styles.btn,
                  styles.confirmBtn,
                  {
                    backgroundColor:
                      !state.selectedImage || uploadMutation.isPending
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                  },
                ]}
                onPress={onConfirm}
              >
                {uploadMutation.isPending ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color={theme.confirmText} size="small" />
                    <Text
                      style={[
                        styles.btnText,
                        { color: theme.confirmText, marginLeft: 8 },
                      ]}
                    >
                      上传中...
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.btnText, { color: theme.confirmText }]}>
                    立即上传
                  </Text>
                )}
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
  imagePicker: {
    height: SCREEN_HEIGHT * 0.45,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  imagePickerEmpty: {
    borderWidth: 2,
    borderStyle: "dashed",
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
