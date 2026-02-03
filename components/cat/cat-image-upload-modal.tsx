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
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMessage } from "@/components/ui/message";
import { CAT_IMAGE_UPLOAD_MODAL_THEME } from "@/constants/theme";
import { useUploadCatImage } from "@/hooks/cat";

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

  const pickImage = async () => {
    try {
      const permissionResult = await requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        message.error("需要访问相册权限才能选择图片");
        return;
      }

      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        if (!ALLOWED_TYPES.includes(asset.mimeType || "")) {
          message.error("请选择 JPEG、PNG 或 WebP 格式的图片");
          return;
        }

        if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
          message.error("图片大小不能超过 10MB");
          return;
        }

        setState({
          selectedImage: {
            uri: asset.uri,
            type: asset.mimeType || "image/jpeg",
            size: asset.fileSize || 0,
            width: asset.width,
            height: asset.height,
          },
        });
      }
    } catch (error: any) {
      message.error(error.message || "选择图片失败");
    }
  };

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

            <TouchableOpacity
              activeOpacity={0.8}
              disabled={uploadMutation.isPending}
              style={[
                styles.imagePicker,
                { backgroundColor: theme.inputBackground },
                !state.selectedImage && [
                  styles.imagePickerEmpty,
                  { borderColor: theme.inputPlaceholder + "80" }, // 50% 透明度
                ],
              ]}
              onPress={pickImage}
            >
              {state.selectedImage ? (
                <View style={styles.previewContainer}>
                  <Image
                    contentFit="cover"
                    source={state.selectedImage.uri}
                    style={styles.selectedImage}
                    transition={200}
                  />
                  {!uploadMutation.isPending && (
                    <View
                      style={[
                        styles.rePickBadge,
                        { backgroundColor: theme.badgeBackground },
                      ]}
                    >
                      <MaterialCommunityIcons
                        color={theme.confirmText}
                        name="pencil"
                        size={14}
                      />
                      <Text
                        style={[
                          styles.rePickText,
                          { color: theme.confirmText },
                        ]}
                      >
                        重选
                      </Text>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.placeholderContainer}>
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: theme.confirmButton + "26" }, // 15% 透明度
                    ]}
                  >
                    <MaterialCommunityIcons
                      color={theme.confirmButton}
                      name="camera-plus"
                      size={32}
                    />
                  </View>
                  <Text
                    style={[styles.placeholderText, { color: theme.title }]}
                  >
                    点击上传照片
                  </Text>
                  <Text
                    style={[
                      styles.placeholderSubtext,
                      { color: theme.inputPlaceholder },
                    ]}
                  >
                    支持高质量图片，最大 10MB
                  </Text>
                </View>
              )}
            </TouchableOpacity>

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
