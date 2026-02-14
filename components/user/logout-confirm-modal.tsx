import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { LOGOUT_CONFIRM_MODAL_THEME } from "@/constants/theme";
import { useLogout } from "@/hooks/auth";

type LogoutConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
};

const LogoutConfirmModal = ({ visible, onClose }: LogoutConfirmModalProps) => {
  const colorScheme = useColorScheme();
  const logoutMutation = useLogout();

  const theme =
    colorScheme === "dark"
      ? LOGOUT_CONFIRM_MODAL_THEME.dark
      : LOGOUT_CONFIRM_MODAL_THEME.light;

  const handleConfirm = async () => {
    await notificationAsync(NotificationFeedbackType.Success);
    logoutMutation.mutate();
  };

  const handleClose = () => {
    if (!logoutMutation.isPending) {
      onClose();
    }
  };

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="none"
      visible={visible}
      onRequestClose={onClose}
    >
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
      >
        <Pressable style={[styles.overlay]} onPress={onClose}>
          <KeyboardAvoidingView behavior={"padding"} style={styles.container}>
            <Animated.View
              entering={SlideInDown.springify()
                .damping(15)
                .stiffness(120)
                .duration(250)}
              exiting={SlideOutDown.duration(200)}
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

                <View style={styles.iconContainer}>
                  <Ionicons
                    color={theme.confirmButton}
                    name="log-out-outline"
                    size={48}
                  />
                </View>

                <View style={styles.header}>
                  <Text style={[styles.title, { color: theme.title }]}>
                    退出登录
                  </Text>
                  <Text
                    style={[styles.subtitle, { color: theme.inputPlaceholder }]}
                  >
                    确定要退出登录吗？
                  </Text>
                </View>

                <View style={styles.footer}>
                  <TouchableOpacity
                    disabled={logoutMutation.isPending}
                    style={[
                      styles.btn,
                      { backgroundColor: theme.cancelButton },
                    ]}
                    onPress={handleClose}
                  >
                    <Text style={[styles.btnText, { color: theme.cancelText }]}>
                      取消
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={logoutMutation.isPending}
                    style={[
                      styles.btn,
                      styles.confirmBtn,
                      {
                        backgroundColor: logoutMutation.isPending
                          ? theme.buttonDisabled
                          : theme.confirmButton,
                      },
                    ]}
                    onPress={handleConfirm}
                  >
                    <Text
                      style={[styles.btnText, { color: theme.confirmText }]}
                    >
                      {logoutMutation.isPending ? (
                        <ActivityIndicator color={theme.confirmText} />
                      ) : (
                        "确定退出"
                      )}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Animated.View>
          </KeyboardAvoidingView>
        </Pressable>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  btn: {
    alignItems: "center",
    borderRadius: 16,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 16,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  confirmBtn: { flex: 2 },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 20,
    width: 36,
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  header: { alignItems: "center", marginBottom: 24 },
  iconContainer: { alignItems: "center", marginBottom: 16 },
  overlay: { flex: 1, justifyContent: "flex-end" },
  subtitle: { fontSize: 14, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { LogoutConfirmModal };
