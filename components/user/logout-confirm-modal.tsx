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
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useState } from "react";
import { LOGOUT_CONFIRM_MODAL_THEME } from "@/constants/theme";
import { useLogout } from "@/hooks/auth";

const SHEET_OFFSCREEN = 1000;

type LogoutConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
};

const LogoutConfirmModal = ({ visible, onClose }: LogoutConfirmModalProps) => {
  const colorScheme = useColorScheme();
  const logoutMutation = useLogout();
  const [state, setState] = useState({
    isSubmitting: false,
  });
  const translateY = useSharedValue(SHEET_OFFSCREEN);
  const overlayOpacity = useSharedValue(0);
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const theme =
    colorScheme === "dark"
      ? LOGOUT_CONFIRM_MODAL_THEME.dark
      : LOGOUT_CONFIRM_MODAL_THEME.light;

  const finishClose = () => {
    onClose();
  };

  const closeWithAnimation = () => {
    if (state.isSubmitting || logoutMutation.isPending) return;

    translateY.value = withTiming(
      SHEET_OFFSCREEN,
      {
        duration: 220,
        easing: Easing.in(Easing.cubic),
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(finishClose);
        }
      },
    );

    overlayOpacity.value = withTiming(0, { duration: 200 });
  };

  const handleConfirm = async () => {
    if (state.isSubmitting || logoutMutation.isPending) return;

    setState((prev) => ({ ...prev, isSubmitting: true }));

    await notificationAsync(NotificationFeedbackType.Success);

    logoutMutation.mutate(undefined, {
      onSettled: () => {
        setState((prev) => ({ ...prev, isSubmitting: false }));
        closeWithAnimation();
      },
    });
  };

  useEffect(() => {
    if (visible) {
      translateY.value = SHEET_OFFSCREEN;
      overlayOpacity.value = 0;

      translateY.value = withTiming(0, {
        duration: 280,
        easing: Easing.out(Easing.cubic),
      });

      overlayOpacity.value = withTiming(1, { duration: 250 });
    }
  }, [visible, overlayOpacity, translateY]);

  return (
    <Modal
      hardwareAccelerated
      statusBarTranslucent
      transparent
      animationType="none"
      visible={visible}
      onRequestClose={closeWithAnimation}
    >
      <View style={styles.fullscreen}>
        {/* 遮罩 */}
        <Pressable style={StyleSheet.absoluteFill} onPress={closeWithAnimation}>
          <Animated.View
            style={[
              styles.overlay,
              { backgroundColor: theme.overlay },
              overlayStyle,
            ]}
          />
        </Pressable>

        {/* Bottom Sheet */}
        <KeyboardAvoidingView behavior="padding" style={styles.container}>
          <Animated.View style={sheetStyle}>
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
                  disabled={state.isSubmitting}
                  style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                  onPress={closeWithAnimation}
                >
                  <Text style={[styles.btnText, { color: theme.cancelText }]}>
                    取消
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={state.isSubmitting}
                  style={[
                    styles.btn,
                    styles.confirmBtn,
                    {
                      backgroundColor: state.isSubmitting
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                    },
                  ]}
                  onPress={handleConfirm}
                >
                  {state.isSubmitting ? (
                    <ActivityIndicator color={theme.confirmText} />
                  ) : (
                    <Text
                      style={[styles.btnText, { color: theme.confirmText }]}
                    >
                      确定退出
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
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
  fullscreen: { flex: 1, justifyContent: "flex-end" },
  header: { alignItems: "center", marginBottom: 24 },
  iconContainer: { alignItems: "center", marginBottom: 16 },
  overlay: { flex: 1 },
  subtitle: { fontSize: 14, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { LogoutConfirmModal };
