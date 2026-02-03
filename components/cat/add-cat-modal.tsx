import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMessage } from "@/components/ui/message";
import { createCatSchema, CreateCatForm } from "@/lib/validations";
import { useCreateCat } from "@/hooks/cat";
import {
  ADD_TAG_MODAL_THEME,
  CAT_IMAGE_UPLOAD_MODAL_THEME,
} from "@/constants/theme";

type CatBreed =
  | "dragonLi"
  | "gingerTabby"
  | "tuxedoCat"
  | "calicoCat"
  | "tortoiseshellCat"
  | "pureWhite"
  | "pureBlack"
  | "shandongLion"
  | "auspiciousBlack"
  | "jianzhouQuadEar"
  | "yellowTabby"
  | "mixedBreed";

type CatGender = "male" | "female" | "unknown";

type SelectedImage = {
  uri: string;
  type: string;
  size: number;
  width: number;
  height: number;
};

type AddCatModalProps = {
  visible: boolean;
  onClose: () => void;
  campusId: string;
  onSuccess?: () => void;
};

const BREED_OPTIONS: { value: CatBreed; label: string }[] = [
  { value: "dragonLi", label: "狸花猫" },
  { value: "gingerTabby", label: "橘猫" },
  { value: "tuxedoCat", label: "奶牛猫" },
  { value: "calicoCat", label: "三花猫" },
  { value: "tortoiseshellCat", label: "玳瑁猫" },
  { value: "pureWhite", label: "纯白猫" },
  { value: "pureBlack", label: "纯黑猫" },
  { value: "shandongLion", label: "山东狮子猫" },
  { value: "auspiciousBlack", label: "玄猫" },
  { value: "jianzhouQuadEar", label: "简州四耳猫" },
  { value: "yellowTabby", label: "黄狸猫" },
  { value: "mixedBreed", label: "其他" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const AddCatModal = ({
  visible,
  onClose,
  campusId,
  onSuccess,
}: AddCatModalProps) => {
  const message = useMessage();
  const colorScheme = useColorScheme();
  const createCatMutation = useCreateCat();

  const theme =
    colorScheme === "dark"
      ? ADD_TAG_MODAL_THEME.dark
      : ADD_TAG_MODAL_THEME.light;

  const [state, setState] = useState<{
    selectedImage: SelectedImage | null;
    showBreedDropdown: boolean;
  }>({
    selectedImage: null,
    showBreedDropdown: false,
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<CreateCatForm>({
    resolver: zodResolver(createCatSchema),
    defaultValues: {
      name: "",
      breed: undefined,
      gender: undefined,
      is_neutered: false,
      location_name: "",
      description: "",
      campus_id: campusId,
    },
    mode: "onChange",
  });

  const watchBreed = watch("breed");
  const watchGender = watch("gender");
  const watchIsNeutered = watch("is_neutered");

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

        setState((prev) => ({
          ...prev,
          selectedImage: {
            uri: asset.uri,
            type: asset.mimeType || "image/jpeg",
            size: asset.fileSize || 0,
            width: asset.width,
            height: asset.height,
          },
        }));
      }
    } catch (error: any) {
      message.error(error.message || "选择图片失败");
    }
  };

  const onConfirm = async (data: CreateCatForm) => {
    if (!state.selectedImage) {
      message.error("请选择猫咪照片");
      return;
    }

    await notificationAsync(NotificationFeedbackType.Success);

    createCatMutation.mutate(
      {
        ...data,
        photoUri: state.selectedImage.uri,
        photoType: state.selectedImage.type,
        photoSize: state.selectedImage.size,
        photoWidth: state.selectedImage.width,
        photoHeight: state.selectedImage.height,
        campus_id: campusId,
      },
      {
        onSuccess: () => {
          message.success("猫咪创建成功");
          onSuccess?.();
          handleClose();
        },
        onError: (error: any) => {
          message.error(error.message || "创建失败");
        },
      },
    );
  };

  const handleClose = () => {
    if (!createCatMutation.isPending) {
      onClose();
      setTimeout(() => {
        reset();
        setState({
          selectedImage: null,
          showBreedDropdown: false,
        });
      }, 300);
    }
  };

  const toggleBreedDropdown = () => {
    setState((prev) => ({
      ...prev,
      showBreedDropdown: !prev.showBreedDropdown,
    }));
  };

  const selectBreed = (breed: CatBreed) => {
    setValue("breed", breed, { shouldValidate: true });
    setState((prev) => ({ ...prev, showBreedDropdown: false }));
  };

  const selectGender = (gender: CatGender) => {
    setValue("gender", gender, { shouldValidate: true });
  };

  const getBreedLabel = (breed: CatBreed | undefined) => {
    if (!breed) return "请选择品种";
    return BREED_OPTIONS.find((b) => b.value === breed)?.label || breed;
  };

  const isFormComplete =
    isValid &&
    state.selectedImage !== null &&
    watch("name") &&
    watch("breed") &&
    watch("gender") &&
    watch("location_name") &&
    watch("description");

  return (
    <Modal
      animationType="slide"
      hardwareAccelerated={true}
      statusBarTranslucent={true}
      transparent={true}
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
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.inputPlaceholder + "4D" },
              ]}
            />

            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                新增猫咪
              </Text>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
              {/* 照片选择 */}
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={createCatMutation.isPending}
                style={[
                  styles.imagePicker,
                  { backgroundColor: theme.inputBackground },
                  !state.selectedImage && [
                    styles.imagePickerEmpty,
                    { borderColor: theme.inputPlaceholder + "80" },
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
                    {!createCatMutation.isPending && (
                      <View
                        style={[
                          styles.rePickBadge,
                          {
                            backgroundColor:
                              colorScheme === "dark"
                                ? CAT_IMAGE_UPLOAD_MODAL_THEME.dark
                                    .badgeBackground
                                : CAT_IMAGE_UPLOAD_MODAL_THEME.light
                                    .badgeBackground,
                          },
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
                        { backgroundColor: theme.confirmButton + "26" },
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

              {/* 名字输入 */}
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldContainer}>
                    <Text style={[styles.label, { color: theme.title }]}>
                      名字 *
                    </Text>
                    <TextInput
                      editable={!createCatMutation.isPending}
                      maxLength={50}
                      placeholder="请输入猫咪名字"
                      placeholderTextColor={theme.inputPlaceholder}
                      returnKeyType="next"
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

              {/* 品种选择 */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.title }]}>
                  品种 *
                </Text>
                <TouchableOpacity
                  disabled={createCatMutation.isPending}
                  style={[
                    styles.dropdownTrigger,
                    { backgroundColor: theme.inputBackground },
                    errors.breed && {
                      borderColor: theme.inputBorderError,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={toggleBreedDropdown}
                >
                  <Text
                    style={[
                      styles.dropdownText,
                      {
                        color: watchBreed
                          ? theme.inputText
                          : theme.inputPlaceholder,
                      },
                    ]}
                  >
                    {getBreedLabel(watchBreed)}
                  </Text>
                  <MaterialCommunityIcons
                    color={theme.inputPlaceholder}
                    name={
                      state.showBreedDropdown ? "chevron-up" : "chevron-down"
                    }
                    size={20}
                  />
                </TouchableOpacity>
                {errors.breed && (
                  <Text style={[styles.errorText, { color: theme.errorText }]}>
                    {errors.breed.message}
                  </Text>
                )}

                {/* 品种下拉选项 */}
                {state.showBreedDropdown && (
                  <View
                    style={[
                      styles.dropdownMenu,
                      { backgroundColor: theme.inputBackground },
                    ]}
                  >
                    {BREED_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.dropdownItem,
                          watchBreed === option.value && {
                            backgroundColor: theme.confirmButton + "20",
                          },
                        ]}
                        onPress={() => selectBreed(option.value)}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            {
                              color:
                                watchBreed === option.value
                                  ? theme.confirmButton
                                  : theme.inputText,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* 性别选择 */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.title }]}>
                  性别 *
                </Text>
                <View style={styles.genderContainer}>
                  {[
                    { value: "male" as CatGender, label: "公" },
                    { value: "female" as CatGender, label: "母" },
                    { value: "unknown" as CatGender, label: "未知" },
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      disabled={createCatMutation.isPending}
                      style={[
                        styles.genderButton,
                        {
                          backgroundColor:
                            watchGender === option.value
                              ? theme.confirmButton
                              : theme.inputBackground,
                        },
                      ]}
                      onPress={() => selectGender(option.value)}
                    >
                      <Text
                        style={[
                          styles.genderButtonText,
                          {
                            color:
                              watchGender === option.value
                                ? theme.confirmText
                                : theme.inputText,
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {errors.gender && (
                  <Text style={[styles.errorText, { color: theme.errorText }]}>
                    {errors.gender.message}
                  </Text>
                )}
              </View>

              {/* 是否绝育 */}
              <View style={styles.fieldContainer}>
                <View style={styles.switchRow}>
                  <Text style={[styles.label, { color: theme.title }]}>
                    是否绝育
                  </Text>
                  <Switch
                    disabled={createCatMutation.isPending}
                    trackColor={{
                      false: theme.inputBackground,
                      true: theme.confirmButton,
                    }}
                    value={watchIsNeutered}
                    onValueChange={(value) =>
                      setValue("is_neutered", value, { shouldValidate: true })
                    }
                  />
                </View>
                <Text
                  style={[
                    styles.neuteredStatus,
                    { color: theme.inputPlaceholder },
                  ]}
                >
                  {watchIsNeutered ? "已绝育" : "未绝育"}
                </Text>
              </View>

              {/* 位置输入 */}
              <Controller
                control={control}
                name="location_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldContainer}>
                    <Text style={[styles.label, { color: theme.title }]}>
                      位置 *
                    </Text>
                    <TextInput
                      editable={!createCatMutation.isPending}
                      maxLength={100}
                      placeholder="例如：图书馆门口、食堂后院"
                      placeholderTextColor={theme.inputPlaceholder}
                      returnKeyType="next"
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackground,
                          color: theme.inputText,
                        },
                        errors.location_name && {
                          borderColor: theme.inputBorderError,
                          borderWidth: 1,
                        },
                      ]}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                    {errors.location_name && (
                      <Text
                        style={[styles.errorText, { color: theme.errorText }]}
                      >
                        {errors.location_name.message}
                      </Text>
                    )}
                  </View>
                )}
              />

              {/* 描述输入 */}
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldContainer}>
                    <Text style={[styles.label, { color: theme.title }]}>
                      描述 *
                    </Text>
                    <TextInput
                      editable={!createCatMutation.isPending}
                      maxLength={500}
                      multiline
                      numberOfLines={4}
                      placeholder="描述一下这只猫咪的特点、性格、出没规律等"
                      placeholderTextColor={theme.inputPlaceholder}
                      style={[
                        styles.textArea,
                        {
                          backgroundColor: theme.inputBackground,
                          color: theme.inputText,
                        },
                        errors.description && {
                          borderColor: theme.inputBorderError,
                          borderWidth: 1,
                        },
                      ]}
                      textAlignVertical="top"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                    {errors.description && (
                      <Text
                        style={[styles.errorText, { color: theme.errorText }]}
                      >
                        {errors.description.message}
                      </Text>
                    )}
                  </View>
                )}
              />
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity
                disabled={createCatMutation.isPending}
                style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                onPress={handleClose}
              >
                <Text style={[styles.btnText, { color: theme.cancelText }]}>
                  取消
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={!isFormComplete || createCatMutation.isPending}
                style={[
                  styles.btn,
                  styles.confirmBtn,
                  {
                    backgroundColor:
                      !isFormComplete || createCatMutation.isPending
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                  },
                ]}
                onPress={handleSubmit(onConfirm)}
              >
                <Text
                  style={[styles.btnText, { color: theme.confirmText }]}
                  selectable
                >
                  {createCatMutation.isPending ? "创建中..." : "确定"}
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
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    maxHeight: "90%",
  },
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  header: { marginBottom: 20, alignItems: "center" },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  scrollView: {
    maxHeight: 500,
  },
  scrollContent: {
    gap: 16,
  },
  fieldContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
  },
  errorText: {
    fontSize: 12,
    marginLeft: 4,
  },
  // 图片选择器样式
  imagePicker: {
    height: 200,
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
  // 下拉菜单样式
  dropdownTrigger: {
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    fontSize: 16,
  },
  dropdownMenu: {
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderRadius: 8,
  },
  dropdownItemText: {
    fontSize: 16,
  },
  // 性别选择样式
  genderContainer: {
    flexDirection: "row",
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  // 绝育开关样式
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  neuteredStatus: {
    fontSize: 12,
    marginTop: 4,
  },
  // 底部按钮样式
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  btn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  confirmBtn: {
    flex: 2,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export { AddCatModal };
export type { AddCatModalProps, CatBreed, CatGender, SelectedImage };
