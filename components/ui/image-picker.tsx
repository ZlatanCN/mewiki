import {
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  useColorScheme,
} from "react-native";
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useMessage } from "./message/message-provider";
import { IMAGE_PICKER_THEME } from "@/constants/theme";

type SelectedImage = {
  uri: string;
  type: string;
  size: number;
  width: number;
  height: number;
};

type ImagePickerProps = {
  /** 当前选中的图片 */
  value?: SelectedImage | null;
  /** 图片变化回调 */
  onChange: (image: SelectedImage | null) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 自定义高度 (默认 SCREEN_HEIGHT * 0.45) */
  height?: number;
  /** 占位符标题 */
  placeholderTitle?: string;
  /** 占位符副标题 */
  placeholderSubtitle?: string;
  /** 重新选择按钮文字 */
  rePickText?: string;
  /** 是否有错误状态 */
  hasError?: boolean;
  /** 圆角大小 (默认 24) */
  borderRadius?: number;
};

const IMAGE_PICKER_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  ALLOWED_TYPES: ["image/jpeg", "image/png", "image/webp"],
} as const;

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const ImagePicker = ({
  value,
  onChange,
  disabled = false,
  height = SCREEN_HEIGHT * 0.45,
  placeholderTitle = "上传照片",
  placeholderSubtitle = "清晰照片有助于更好地认识它",
  rePickText = "更换",
  hasError = false,
  borderRadius = 24,
}: ImagePickerProps) => {
  const message = useMessage();
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? IMAGE_PICKER_THEME.dark : IMAGE_PICKER_THEME.light;

  const pickImage = async () => {
    try {
      const permissionResult = await requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        message.error("需要访问相册权限");
        return;
      }

      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        // 验证文件类型
        if (
          !IMAGE_PICKER_CONFIG.ALLOWED_TYPES.includes(asset.mimeType as any)
        ) {
          message.error("格式不支持 (仅 JPEG/PNG/WebP)");
          return;
        }

        // 验证文件大小
        if (
          asset.fileSize &&
          asset.fileSize > IMAGE_PICKER_CONFIG.MAX_FILE_SIZE
        ) {
          message.error("图片太大 (最大 10MB)");
          return;
        }

        onChange({
          uri: asset.uri,
          type: asset.mimeType || "image/webp",
          size: asset.fileSize || 0,
          width: asset.width,
          height: asset.height,
        });
      }
    } catch (error: any) {
      message.error(error.message || "选择失败");
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      style={[
        styles.container,
        {
          height,
          backgroundColor: theme.inputBackground,
          borderRadius,
        },
        !value && {
          borderStyle: "dashed",
          borderWidth: 2,
          borderColor: theme.inputPlaceholder + "40",
        },
        hasError && {
          borderColor: theme.inputBorderError,
          borderWidth: 2,
        },
      ]}
      onPress={pickImage}
    >
      {value ? (
        <View style={styles.previewContainer}>
          <Image
            contentFit="cover"
            source={value.uri}
            style={[styles.selectedImage, { borderRadius }]}
            transition={300}
          />

          {!disabled && (
            <View
              style={[
                styles.rePickBadge,
                { backgroundColor: theme.badgeBackground },
              ]}
            >
              <Ionicons color={theme.confirmText} name="pencil" size={14} />
              <Text style={[styles.rePickText, { color: theme.confirmText }]}>
                {rePickText}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.placeholderContainer}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: theme.confirmButton + "15" },
            ]}
          >
            <Ionicons color={theme.confirmButton} name="camera" size={32} />
          </View>
          <Text style={[styles.placeholderText, { color: theme.title }]}>
            {placeholderTitle}
          </Text>
          <Text
            style={[
              styles.placeholderSubtext,
              { color: theme.inputPlaceholder },
            ]}
          >
            {placeholderSubtitle}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircle: {
    alignItems: "center",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    marginBottom: 12,
    width: 56,
  },
  placeholderContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  placeholderSubtext: {
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
  },
  placeholderText: {
    fontSize: 17,
    fontWeight: "800",
  },
  previewContainer: {
    height: "100%",
    position: "relative",
    width: "100%",
  },
  rePickBadge: {
    alignItems: "center",
    borderRadius: 12,
    bottom: 12,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: "absolute",
    right: 12,
  },
  rePickText: {
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 4,
  },
  selectedImage: {
    height: "100%",
    width: "100%",
  },
});

export { ImagePicker };
