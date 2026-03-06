import React, { useRef, useEffect, useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  BackHandler,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetFooter,
} from "@gorhom/bottom-sheet";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePicker, useMessage } from "../ui";
import { useUploadCatImage } from "@/hooks/cat";
import { UploadImageForm, uploadImageSchema } from "@/lib/validations";
import { useTheme } from "@/contexts";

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
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const message = useMessage();
  const uploadMutation = useUploadCatImage(catId);
  const { theme } = useTheme();
  const modalTheme = theme.catImageUploadModal;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadImageForm>({
    resolver: zodResolver(uploadImageSchema),
  });

  const handleClose = () => {
    if (isSubmitting || uploadMutation.isPending) return;
    bottomSheetRef.current?.dismiss();
    reset();
    onClose();
  };

  const onConfirm = async (data: UploadImageForm) => {
    if (isSubmitting || uploadMutation.isPending) return;
    setIsSubmitting(true);
    await notificationAsync(NotificationFeedbackType.Success);

    uploadMutation.mutate(
      {
        catId,
        fileUri: data.image.uri,
        fileSize: data.image.size,
        width: data.image.width,
      },
      {
        onSuccess: () => {
          message.success("照片添加成功");
          setIsSubmitting(false);
          reset();
          handleClose();
        },
        onError: (error: any) => {
          message.error(error?.message || "上传失败，请重试");
          setIsSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    if (visible) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [visible]);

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
        { backgroundColor: modalTheme.background },
      ]}
      enablePanDownToClose={!isSubmitting}
      footerComponent={(footerProps) => (
        <BottomSheetFooter {...footerProps} bottomInset={0}>
          <View
            style={[styles.footer, { backgroundColor: modalTheme.background }]}
          >
            <TouchableOpacity
              disabled={isSubmitting}
              style={[styles.btn, { backgroundColor: modalTheme.cancelButton }]}
              onPress={handleClose}
            >
              <Text style={[styles.btnText, { color: modalTheme.cancelText }]}>
                取消
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={isSubmitting}
              style={[
                styles.btn,
                styles.confirmBtn,
                {
                  backgroundColor: isSubmitting
                    ? modalTheme.buttonDisabled
                    : modalTheme.confirmButton,
                },
              ]}
              onPress={handleSubmit(onConfirm)}
            >
              {isSubmitting ? (
                <ActivityIndicator color={modalTheme.confirmText} />
              ) : (
                <Text
                  style={[styles.btnText, { color: modalTheme.confirmText }]}
                >
                  立即上传
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </BottomSheetFooter>
      )}
      handleIndicatorStyle={{
        backgroundColor: modalTheme.inputPlaceholder + "4D",
      }}
      keyboardBlurBehavior="restore"
      ref={bottomSheetRef}
      onDismiss={onClose}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: modalTheme.title }]}>
            上传猫咪照片
          </Text>
          <Text
            style={[styles.subtitle, { color: modalTheme.inputPlaceholder }]}
          >
            记录猫咪的每一个可爱瞬间
          </Text>
        </View>

        <Controller
          control={control}
          name="image"
          render={({ field: { onChange, value } }) => (
            <View>
              <ImagePicker
                borderRadius={20}
                disabled={isSubmitting}
                hasError={!!errors.image}
                placeholderSubtitle="支持高质量图片，最大 10MB"
                placeholderTitle="点击上传照片"
                rePickText="重选"
                value={value}
                onChange={onChange}
              />
              {errors.image && (
                <Text
                  style={[
                    styles.errorText,
                    { color: modalTheme.inputBorderError },
                  ]}
                >
                  {errors.image.message}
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
    borderRadius: 16,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 16,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  confirmBtn: { flex: 2 },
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
  header: { alignItems: "center", marginBottom: 24 },

  subtitle: { fontSize: 13, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { CatImageUploadModal };
