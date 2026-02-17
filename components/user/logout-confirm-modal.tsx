import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetFooter,
} from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useRef } from "react";
import { LOGOUT_CONFIRM_MODAL_THEME } from "@/constants/theme";
import { useLogout } from "@/hooks/auth";

type LogoutConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
};

const LogoutConfirmModal = ({ visible, onClose }: LogoutConfirmModalProps) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const logoutMutation = useLogout();
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark"
      ? LOGOUT_CONFIRM_MODAL_THEME.dark
      : LOGOUT_CONFIRM_MODAL_THEME.light;

  const handleClose = () => {
    if (logoutMutation.isPending) return;
    sheetRef.current?.dismiss();
  };

  const handleConfirm = async () => {
    if (logoutMutation.isPending) return;

    await notificationAsync(NotificationFeedbackType.Success);

    logoutMutation.mutate(undefined, {
      onSettled: () => {
        sheetRef.current?.dismiss();
      },
    });
  };

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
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
          opacity={0.5}
        />
      )}
      backgroundStyle={[
        styles.background,
        { backgroundColor: theme.background },
      ]}
      enablePanDownToClose={!logoutMutation.isPending}
      footerComponent={(footerProps) => (
        <BottomSheetFooter {...footerProps}>
          <View style={[styles.footer, { backgroundColor: theme.background }]}>
            <TouchableOpacity
              disabled={logoutMutation.isPending}
              style={[styles.btn, { backgroundColor: theme.cancelButton }]}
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
              {logoutMutation.isPending ? (
                <ActivityIndicator color={theme.confirmText} />
              ) : (
                <Text style={[styles.btnText, { color: theme.confirmText }]}>
                  确定退出
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </BottomSheetFooter>
      )}
      handleIndicatorStyle={{
        backgroundColor: theme.inputPlaceholder + "4D",
      }}
      ref={sheetRef}
      onDismiss={onClose}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            color={theme.confirmButton}
            name="log-out-outline"
            size={48}
          />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.title }]}>退出登录</Text>
          <Text style={[styles.subtitle, { color: theme.inputPlaceholder }]}>
            确定要退出登录吗？
          </Text>
        </View>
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
  btnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  confirmBtn: {
    flex: 2,
  },
  content: {
    paddingBottom: 100,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
  },
});

export { LogoutConfirmModal };
