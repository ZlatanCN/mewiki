import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Platform,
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
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import DropDownPicker from "react-native-dropdown-picker";
import { useMessage } from "@/components/ui/message";
import { createCatSchema, CreateCatForm } from "@/lib/validations";
import { useCreateCat } from "@/hooks/cat";
import { useUser } from "@/hooks/auth";
import { ADD_CAT_THEME } from "@/constants/theme";
import { BREEDS, GENDERS } from "@/constants/cat-attributes";
import { ImagePicker } from "@/components/ui/image-picker";

const AddCatPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const queryClient = useQueryClient();
  const createCatMutation = useCreateCat();
  const { data: user } = useUser();
  const scrollViewRef = useRef<ScrollView>(null);
  const descriptionInputRef = useRef<TextInput>(null);
  const [state, setState] = useState({
    showBreedDropdown: false,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCatForm>({
    resolver: zodResolver(createCatSchema),
    defaultValues: {
      name: "",
      breed: undefined,
      gender: undefined,
      is_neutered: false,
      location_name: "",
      description: "",
      campus_id: user?.campus_id || "",
      photo: undefined,
    },
    mode: "onChange",
  });

  const theme =
    colorScheme === "dark" ? ADD_CAT_THEME.dark : ADD_CAT_THEME.light;

  const onConfirm = async (data: CreateCatForm) => {
    await notificationAsync(NotificationFeedbackType.Success);
    createCatMutation.mutate(
      {
        ...data,
        photoUri: data.photo.uri,
        photoType: data.photo.type,
        photoSize: data.photo.size,
        photoWidth: data.photo.width,
        photoHeight: data.photo.height,
        campus_id: user?.campus_id || data.campus_id,
      },
      {
        onSuccess: () => {
          message.success("发布成功");
          queryClient.invalidateQueries({ queryKey: ["cats"] });
          router.back();
        },
        onError: (e) => message.error(e.message || "发布失败"),
      },
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      {/* AppBar */}
      <View style={styles.appBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons color={theme.title} name="close" size={28} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: theme.title }]}>
          新增猫咪
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={"padding"}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 20 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
        >
          {/* 照片选择 (Photo Picker) */}
          <View style={styles.inputWrapper}>
            <Controller
              control={control}
              name="photo"
              render={({ field: { onChange, value } }) => (
                <ImagePicker
                  disabled={createCatMutation.isPending}
                  hasError={!!errors.photo}
                  placeholderSubtitle="清晰照片有助于更好地认识它"
                  placeholderTitle="上传首照"
                  rePickText="更换"
                  value={value}
                  onChange={onChange}
                />
              )}
            />
            {errors.photo && (
              <Text
                style={[styles.errorText, { color: theme.inputBorderError }]}
              >
                {errors.photo.message}
              </Text>
            )}
          </View>

          <View style={styles.formGroup}>
            {/* 名字 (Name) */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.title }]}>名字 *</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    autoCapitalize="none"
                    enterKeyHint="next"
                    placeholder="起个名字"
                    placeholderTextColor={theme.inputPlaceholder}
                    returnKeyType="next"
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.inputText,
                        borderColor: errors.name
                          ? theme.inputBorderError
                          : "transparent",
                        borderWidth: 1,
                      },
                    ]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.name && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.name.message}
                </Text>
              )}
            </View>

            {/* 品种 (Breed) - DropDownPicker */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.title }]}>品种 *</Text>
              <Controller
                control={control}
                name="breed"
                render={({ field: { onChange, value } }) => (
                  <DropDownPicker
                    dropDownContainerStyle={{
                      backgroundColor: theme.inputBackground,
                      borderColor: theme.inputPlaceholder + "20",
                    }}
                    items={BREEDS.map((b) => ({
                      label: b.label,
                      value: b.value,
                    }))}
                    listMode="SCROLLVIEW"
                    open={state.showBreedDropdown}
                    placeholder="选择品种"
                    placeholderStyle={{ color: theme.inputPlaceholder }}
                    setOpen={(val) =>
                      setState((prev) => ({
                        ...prev,
                        showBreedDropdown:
                          typeof val === "function"
                            ? val(prev.showBreedDropdown)
                            : val,
                      }))
                    }
                    setValue={(callback) =>
                      onChange(
                        typeof callback === "function"
                          ? callback(value)
                          : callback,
                      )
                    }
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: theme.inputBackground,
                        borderColor: errors.breed
                          ? theme.inputBorderError
                          : "transparent",
                      },
                    ]}
                    textStyle={{ color: theme.inputText, fontSize: 16 }}
                    value={value}
                  />
                )}
              />
              {errors.breed && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.breed.message}
                </Text>
              )}
            </View>

            {/* 性别 (Gender) */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.title }]}>性别 *</Text>
              <Controller
                control={control}
                name="gender"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.genderContainer}>
                    {GENDERS.map((g) => (
                      <TouchableOpacity
                        key={g.value}
                        style={[
                          styles.genderButton,
                          {
                            backgroundColor:
                              value === g.value
                                ? theme.confirmButton
                                : theme.inputBackground,
                            borderColor: errors.gender
                              ? theme.inputBorderError
                              : "transparent",
                            borderWidth: 1,
                          },
                        ]}
                        onPress={() => onChange(g.value)}
                      >
                        <Text
                          style={[
                            styles.genderButtonText,
                            {
                              color:
                                value === g.value
                                  ? theme.confirmText
                                  : theme.inputText,
                            },
                          ]}
                        >
                          {g.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
              {errors.gender && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.gender.message}
                </Text>
              )}
            </View>

            {/* 绝育 (Neutered) */}
            <Controller
              control={control}
              name="is_neutered"
              render={({ field: { onChange, value } }) => (
                <View style={styles.switchRow}>
                  <Text style={[styles.label, { color: theme.title }]}>
                    是否已绝育
                  </Text>
                  <Switch
                    ios_backgroundColor={theme.switchTrackInactive}
                    thumbColor={
                      value
                        ? theme.switchThumbActive
                        : theme.switchThumbInactive
                    }
                    trackColor={{
                      false: theme.switchTrackInactive,
                      true: theme.confirmButton,
                    }}
                    value={value}
                    onValueChange={onChange}
                  />
                </View>
              )}
            />

            {/* 位置 (Location) */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.title }]}>
                常驻位置 *
              </Text>
              <Controller
                control={control}
                name="location_name"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    enterKeyHint="next"
                    placeholder="例如：教学楼A区草坪"
                    placeholderTextColor={theme.inputPlaceholder}
                    returnKeyType="next"
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.inputText,
                        borderColor: errors.location_name
                          ? theme.inputBorderError
                          : "transparent",
                        borderWidth: 1,
                      },
                    ]}
                    value={value}
                    onChangeText={onChange}
                    onSubmitEditing={() => descriptionInputRef.current?.focus()}
                  />
                )}
              />
              {errors.location_name && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.location_name.message}
                </Text>
              )}
            </View>

            {/* 描述 (Description) */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.title }]}>描述 *</Text>
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    multiline
                    numberOfLines={4}
                    placeholder="性格或特征..."
                    placeholderTextColor={theme.inputPlaceholder}
                    ref={descriptionInputRef}
                    style={[
                      styles.textArea,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.inputText,
                        borderColor: errors.description
                          ? theme.inputBorderError
                          : "transparent",
                        borderWidth: 1,
                      },
                    ]}
                    textAlignVertical="top"
                    value={value}
                    onChangeText={onChange}
                    onFocus={() => {
                      setTimeout(() => {
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }, 100);
                    }}
                  />
                )}
              />
              {errors.description && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.description.message}
                </Text>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Footer - No more absolute! */}
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
        >
          <TouchableOpacity
            style={[styles.cancelBtn, { backgroundColor: theme.cancelButton }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.btnText, { color: theme.cancelText }]}>
              放弃
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={createCatMutation.isPending}
            style={[
              styles.confirmBtn,
              {
                backgroundColor: createCatMutation.isPending
                  ? theme.buttonDisabled
                  : theme.confirmButton,
              },
            ]}
            onPress={handleSubmit(onConfirm)}
          >
            <Text style={[styles.btnText, { color: theme.confirmText }]}>
              {createCatMutation.isPending ? (
                <ActivityIndicator color={theme.confirmText} />
              ) : (
                "发布喵咪"
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  backButton: { padding: 4 },
  appBarTitle: { fontSize: 18, fontWeight: "800" },
  scrollContent: { padding: 20, gap: 24 },
  formGroup: { gap: 20 },
  fieldContainer: { gap: 10 },
  inputWrapper: {
    marginBottom: 24,
    position: "relative",
  },
  errorText: {
    position: "absolute",
    bottom: -18,
    left: 8,
    fontSize: 12,
    fontWeight: "500",
  },
  label: { fontSize: 15, fontWeight: "700" },
  input: { borderRadius: 16, padding: 18, fontSize: 16 },
  dropdown: {
    borderRadius: 16,
    paddingHorizontal: 18,
    height: 58,
    borderWidth: 0,
  },
  textArea: { borderRadius: 16, padding: 18, fontSize: 16, minHeight: 120 },
  previewContainer: { width: "100%", height: "100%" },
  selectedImage: { width: "100%", height: "100%" },
  rePickBadge: {
    position: "absolute",
    right: 12,
    bottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  rePickText: { fontSize: 12, fontWeight: "700", marginLeft: 4 },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  placeholderContainer: { alignItems: "center" },
  placeholderText: { fontSize: 17, fontWeight: "800" },
  placeholderSubtext: { fontSize: 13, marginTop: 4 },
  genderContainer: { flexDirection: "row", gap: 12 },
  genderButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  genderButtonText: { fontSize: 16, fontWeight: "700" },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  confirmBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  btnText: { fontSize: 16, fontWeight: "800" },
});

export default AddCatPage;
