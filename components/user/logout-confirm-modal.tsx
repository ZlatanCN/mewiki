import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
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
import { useLogout } from "@/hooks/auth";
import { useTheme } from "@/contexts";

type LogoutConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
};

const LogoutConfirmModal = ({ visible, onClose }: LogoutConfirmModalProps) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const logoutMutation = useLogout();
  const { theme } = useTheme();
  const modalTheme = theme.logoutConfirmModal;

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
        { backgroundColor: modalTheme.background },
      ]}
      enablePanDownToClose={!logoutMutation.isPending}
      footerComponent={(footerProps) => (
        <BottomSheetFooter {...footerProps}>
          <View
            style={[styles.footer, { backgroundColor: modalTheme.background }]}
          >
            <TouchableOpacity
              disabled={logoutMutation.isPending}
              style={[styles.btn, { backgroundColor: modalTheme.cancelButton }]}
              onPress={handleClose}
            >
              <Text style={[styles.btnText, { color: modalTheme.cancelText }]}>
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
                    ? modalTheme.buttonDisabled
                    : modalTheme.confirmButton,
                },
              ]}
              onPress={handleConfirm}
            >
              {logoutMutation.isPending ? (
                <ActivityIndicator color={modalTheme.confirmText} />
              ) : (
                <Text
                  style={[styles.btnText, { color: modalTheme.confirmText }]}
                >
                  确定退出
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </BottomSheetFooter>
      )}
      handleIndicatorStyle={{
        backgroundColor: modalTheme.inputPlaceholder + "4D",
      }}
      ref={sheetRef}
      onDismiss={onClose}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            color={modalTheme.confirmButton}
            name="log-out-outline"
            size={48}
          />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: modalTheme.title }]}>
            退出登录
          </Text>
          <Text
            style={[styles.subtitle, { color: modalTheme.inputPlaceholder }]}
          >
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
