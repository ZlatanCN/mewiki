import { zodResolver } from "@hookform/resolvers/zod";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useMessage } from "../ui/message";
import { createTagSchema, CreateTagForm } from "@/lib/validations";
import { useAddTag } from "@/hooks/cat";
import { ADD_TAG_MODAL_THEME } from "@/constants/theme";

type AddTagModalProps = {
  catId: string;
  visible: boolean;
  onClose: () => void;
};

const AddTagModal = ({ visible, onClose, catId }: AddTagModalProps) => {
  const message = useMessage();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTagForm>({
    resolver: zodResolver(createTagSchema),
    defaultValues: { name: "" },
    mode: "onChange", // 实时校验，控制确定按钮状态
  });
  const addTagMutation = useAddTag(catId);
  const colorScheme = useColorScheme();
  const inputRef = useRef<TextInput>(null);

  const theme =
    colorScheme === "dark"
      ? ADD_TAG_MODAL_THEME.dark
      : ADD_TAG_MODAL_THEME.light;

  const onConfirm = async (data: CreateTagForm) => {
    await notificationAsync(NotificationFeedbackType.Success);
    addTagMutation.mutate(data.name, {
      onSuccess: () => {
        onClose(); // 成功后关闭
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

      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [reset, visible]);

  return (
    <Modal
      animationType="slide"
      hardwareAccelerated={true}
      statusBarTranslucent={true}
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView behavior={"padding"} style={styles.container}>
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
                新增标签
              </Text>
            </View>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <TextInput
                    editable={!addTagMutation.isPending}
                    maxLength={10}
                    placeholder="例如：话唠、亲人、干饭王"
                    placeholderTextColor={theme.inputPlaceholder}
                    ref={inputRef}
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
                    <Text
                      style={[styles.errorText, { color: theme.errorText }]}
                    >
                      {errors.name.message}
                    </Text>
                  )}
                </View>
              )}
            />

            <View style={styles.footer}>
              <TouchableOpacity
                disabled={addTagMutation.isPending}
                style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                onPress={onClose}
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
                <Text style={[styles.btnText, { color: theme.confirmText }]}>
                  {addTagMutation.isPending ? (
                    <ActivityIndicator color={theme.confirmText} />
                  ) : (
                    "确定"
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
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  header: { marginBottom: 24, alignItems: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  btn: {
    flex: 1,
    padding: 16,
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
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
});

export { AddTagModal };
