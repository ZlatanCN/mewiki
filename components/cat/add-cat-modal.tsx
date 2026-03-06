import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Switch,
  ActivityIndicator,
  BackHandler,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useMessage, ImagePicker, BottomSheetSelector } from "@/components/ui";
import { createCatSchema, CreateCatForm } from "@/lib/validations";
import { useCreateCat } from "@/hooks/cat";
import { useUser } from "@/hooks/user";
import { BREEDS, GENDERS } from "@/constants/cat-attributes";
import { useTheme } from "@/contexts";

type AddCatModalProps = {
  visible: boolean;
  onClose: () => void;
};

const AddCatModal = ({ visible, onClose }: AddCatModalProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const { theme } = useTheme();
  const t = theme.addCat;
  const message = useMessage();
  const queryClient = useQueryClient();
  const createCatMutation = useCreateCat();
  const { data: user } = useUser();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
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
          onClose();
        },
        onError: (e) => message.error(e.message || "发布失败"),
      },
    );
  };

  const handleKeyboardDismiss = () => {
    bottomSheetRef.current?.snapToIndex(0);
  };

  useKeyboardHandler({
    onStart: (e) => {
      "worklet";
      const willKeyboardDismiss = e.progress === 0;
      if (willKeyboardDismiss) {
        scheduleOnRN(handleKeyboardDismiss);
      }
    },
  });

  useEffect(() => {
    if (visible) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
      reset();
    }
  }, [visible, reset]);

  useEffect(() => {
    const handleBackPress = () => {
      if (visible) {
        onClose(); // 如果 Modal 可见，执行关闭
        return true; // 返回 true 表示拦截该事件，不执行系统默认返回
      }
      return false; // 如果 Modal 不可见，不拦截
    };

    // 添加监听
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );

    // 清理函数：组件卸载或 visible 改变时移除监听
    return () => subscription.remove();
  }, [visible, onClose]);

  return (
    <BottomSheetModal
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
        />
      )}
      backgroundStyle={[styles.background, { backgroundColor: t.background }]}
      enableContentPanningGesture={false}
      enableDynamicSizing={false}
      enablePanDownToClose={true}
      handleIndicatorStyle={{ backgroundColor: t.title + "40" }}
      // keyboardBlurBehavior="none"
      ref={bottomSheetRef}
      snapPoints={["80%"]}
      onDismiss={onClose}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: t.title }]}>新增猫咪</Text>
      </View>
      <BottomSheetScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 照片选择 */}
        <View style={styles.inputWrapper}>
          <Controller
            control={control}
            name="photo"
            render={({ field: { onChange, value } }) => (
              <ImagePicker
                disabled={createCatMutation.isPending}
                hasError={!!errors.photo}
                placeholderTitle="上传首照"
                value={value}
                onChange={onChange}
              />
            )}
          />
        </View>

        <View style={styles.formGroup}>
          {/* 名字 */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: t.title }]}>名字 *</Text>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <BottomSheetTextInput
                  autoCapitalize="none"
                  enterKeyHint="next"
                  placeholder="起个名字"
                  placeholderTextColor={t.inputPlaceholder}
                  returnKeyType="next"
                  style={[
                    styles.input,
                    {
                      backgroundColor: t.inputBackground,
                      color: t.inputText,
                      borderColor: errors.name
                        ? t.inputBorderError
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
              <Text style={[styles.errorText, { color: t.inputBorderError }]}>
                {errors.name.message}
              </Text>
            )}
          </View>

          {/* 品种 */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: t.title }]}>品种 *</Text>
            <Controller
              control={control}
              name="breed"
              render={({ field: { onChange, value } }) => (
                <BottomSheetSelector
                  items={BREEDS.map((b) => ({
                    id: b.value,
                    name: b.label,
                  }))}
                  label="选择品种"
                  placeholder="选择品种"
                  placeholderColor={t.inputPlaceholder}
                  selectedId={value}
                  triggerStyle={{
                    backgroundColor: t.inputBackground,
                    borderColor: errors.breed
                      ? t.inputBorderError
                      : "transparent",
                    borderWidth: 1,
                    borderRadius: 16,
                    padding: 18,
                    height: undefined,
                    paddingHorizontal: undefined,
                  }}
                  triggerTextStyle={{ color: t.inputText }}
                  onSelect={(item) => onChange(item.id)}
                />
              )}
            />
            {errors.breed && (
              <Text style={[styles.errorText, { color: t.inputBorderError }]}>
                {errors.breed.message}
              </Text>
            )}
          </View>

          {/* 性别 */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: t.title }]}>性别 *</Text>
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
                              ? t.confirmButton
                              : t.inputBackground,
                          borderColor: errors.gender
                            ? t.inputBorderError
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
                              value === g.value ? t.confirmText : t.inputText,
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
              <Text style={[styles.errorText, { color: t.inputBorderError }]}>
                {errors.gender.message}
              </Text>
            )}
          </View>

          {/* 绝育 */}
          <Controller
            control={control}
            name="is_neutered"
            render={({ field: { onChange, value } }) => (
              <View style={styles.switchRow}>
                <Text style={[styles.label, { color: t.title }]}>
                  是否已绝育
                </Text>
                <Switch
                  ios_backgroundColor={t.switchTrackInactive}
                  thumbColor={
                    value ? t.switchThumbActive : t.switchThumbInactive
                  }
                  trackColor={{
                    false: t.switchTrackInactive,
                    true: t.confirmButton,
                  }}
                  value={value}
                  onValueChange={onChange}
                />
              </View>
            )}
          />

          {/* 位置 */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: t.title }]}>常驻位置 *</Text>
            <Controller
              control={control}
              name="location_name"
              render={({ field: { onChange, value, onBlur } }) => (
                <BottomSheetTextInput
                  enterKeyHint="next"
                  placeholder="例如：教学楼A区草坪"
                  placeholderTextColor={t.inputPlaceholder}
                  returnKeyType="next"
                  style={[
                    styles.input,
                    {
                      backgroundColor: t.inputBackground,
                      color: t.inputText,
                      borderColor: errors.location_name
                        ? t.inputBorderError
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
            {errors.location_name && (
              <Text style={[styles.errorText, { color: t.inputBorderError }]}>
                {errors.location_name.message}
              </Text>
            )}
          </View>

          {/* 描述 */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: t.title }]}>描述 *</Text>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value, onBlur } }) => (
                <BottomSheetTextInput
                  multiline
                  numberOfLines={4}
                  placeholder="性格或特征..."
                  placeholderTextColor={t.inputPlaceholder}
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: t.inputBackground,
                      color: t.inputText,
                      borderColor: errors.description
                        ? t.inputBorderError
                        : "transparent",
                      borderWidth: 1,
                    },
                  ]}
                  textAlignVertical="top"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                />
              )}
            />
            {errors.description && (
              <Text style={[styles.errorText, { color: t.inputBorderError }]}>
                {errors.description.message}
              </Text>
            )}
          </View>
        </View>

        {/* 操作按钮 */}
        <View style={[styles.footer, { backgroundColor: t.background }]}>
          <TouchableOpacity
            style={[styles.cancelBtn, { backgroundColor: t.cancelButton }]}
            onPress={onClose}
          >
            <Text style={[styles.btnText, { color: t.cancelText }]}>放弃</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={createCatMutation.isPending}
            style={[
              styles.confirmBtn,
              {
                backgroundColor: createCatMutation.isPending
                  ? t.buttonDisabled
                  : t.confirmButton,
              },
            ]}
            onPress={handleSubmit(onConfirm)}
          >
            <Text style={[styles.btnText, { color: t.confirmText }]}>
              {createCatMutation.isPending ? (
                <ActivityIndicator color={t.confirmText} />
              ) : (
                "发布喵咪"
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  btnText: { fontSize: 16, fontWeight: "800" },
  cancelBtn: {
    alignItems: "center",
    borderRadius: 16,
    flex: 1,
    paddingVertical: 16,
  },
  confirmBtn: {
    alignItems: "center",
    borderRadius: 16,
    flex: 2,
    paddingVertical: 16,
  },
  errorText: {
    bottom: -18,
    fontSize: 12,
    fontWeight: "500",
    left: 8,
    position: "absolute",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 12,
  },
  formGroup: { gap: 20 },
  genderButton: {
    alignItems: "center",
    borderRadius: 16,
    flex: 1,
    paddingVertical: 14,
  },
  genderButtonText: { fontSize: 16, fontWeight: "700" },
  genderContainer: { flexDirection: "row", gap: 12 },
  header: { alignItems: "center", paddingVertical: 12 },
  input: { borderRadius: 16, fontSize: 16, padding: 18 },
  inputWrapper: { gap: 10, position: "relative" },
  label: { fontSize: 15, fontWeight: "700" },
  scrollContent: {
    gap: 24,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  textArea: { borderRadius: 16, fontSize: 16, minHeight: 100, padding: 18 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { AddCatModal };
