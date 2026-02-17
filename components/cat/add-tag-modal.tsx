import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetTextInput,
  BottomSheetFooter,
} from "@gorhom/bottom-sheet";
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
  const sheetRef = useRef<BottomSheetModal>(null);
  const message = useMessage();
  const addTagMutation = useAddTag(catId);
  const colorScheme = useColorScheme();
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

  const theme =
    colorScheme === "dark"
      ? ADD_TAG_MODAL_THEME.dark
      : ADD_TAG_MODAL_THEME.light;

  const handleClose = () => {
    sheetRef.current?.dismiss();
  };

  const onConfirm = async (data: CreateTagForm) => {
    await notificationAsync(NotificationFeedbackType.Success);

    addTagMutation.mutate(data.name, {
      onSuccess: () => {
        handleClose();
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
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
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
      backgroundStyle={[
        styles.background,
        { backgroundColor: theme.background },
      ]}
      enablePanDownToClose={true}
      footerComponent={(footerProps) => (
        <BottomSheetFooter {...footerProps}>
          <View style={[styles.footer, { backgroundColor: theme.background }]}>
            <TouchableOpacity
              disabled={addTagMutation.isPending}
              style={[styles.btn, { backgroundColor: theme.cancelButton }]}
              onPress={handleClose}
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
                <Text style={[styles.btnText, { color: theme.confirmText }]}>
                  确定
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </BottomSheetFooter>
      )}
      handleIndicatorStyle={{
        backgroundColor: theme.inputPlaceholder + "4D",
      }}
      keyboardBlurBehavior="restore"
      ref={sheetRef}
      onDismiss={onClose}
    >
      <BottomSheetView style={styles.content}>
        <Text style={[styles.title, { color: theme.title }]}>新增标签</Text>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <View>
              <BottomSheetTextInput
                editable={!addTagMutation.isPending}
                maxLength={10}
                placeholder="例如：话唠、亲人、干饭王"
                placeholderTextColor={theme.inputPlaceholder}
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
                <Text style={[styles.errorText, { color: theme.errorText }]}>
                  {errors.name.message}
                </Text>
              )}
            </View>
          )}
        />
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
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
  content: {
    paddingBottom: 100,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  input: {
    borderRadius: 12,
    fontSize: 16,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 24,
    textAlign: "center",
  },
});

export { AddTagModal };
