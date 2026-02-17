import { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
  BackHandler,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetFooter,
} from "@gorhom/bottom-sheet";
import Ionicons from "@expo/vector-icons/Ionicons";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useThemeStore, Theme } from "@/stores";
import { THEME_PICKER_MODAL_THEME } from "@/constants/theme";

const THEME_OPTIONS: {
  value: Theme;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "system", label: "跟随系统", icon: "contrast" },
  { value: "light", label: "浅色模式", icon: "sunny" },
  { value: "dark", label: "深色模式", icon: "moon" },
] as const;

type ThemePickerModalProps = {
  visible: boolean;
  onClose: () => void;
};

const ThemePickerModal = ({ visible, onClose }: ThemePickerModalProps) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const themePreference = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const theme =
    colorScheme === "dark"
      ? THEME_PICKER_MODAL_THEME.dark
      : THEME_PICKER_MODAL_THEME.light;

  const handleConfirm = async () => {
    await notificationAsync(NotificationFeedbackType.Success);
    sheetRef.current?.dismiss();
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
              style={[
                styles.doneButton,
                { backgroundColor: theme.confirmButton },
              ]}
              onPress={handleConfirm}
            >
              <Text
                style={[styles.doneButtonText, { color: theme.confirmText }]}
              >
                完成
              </Text>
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
        <Text style={[styles.title, { color: theme.title }]}>外观</Text>

        <View style={styles.optionsContainer}>
          {THEME_OPTIONS.map((option, index) => {
            const isSelected = option.value === themePreference;

            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionRow,
                  index !== THEME_OPTIONS.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.inputPlaceholder + "33",
                  },
                ]}
                onPress={() => setTheme(option.value)}
              >
                <View style={styles.optionLeft}>
                  <Ionicons
                    color={isSelected ? theme.confirmButton : theme.title}
                    name={option.icon}
                    size={22}
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: theme.title },
                      isSelected && { fontWeight: "700" },
                    ]}
                  >
                    {option.label}
                  </Text>
                </View>

                {isSelected && (
                  <Ionicons
                    color={theme.confirmButton}
                    name="checkmark"
                    size={22}
                  />
                )}
              </TouchableOpacity>
            );
          })}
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
  content: {
    paddingBottom: 100,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  doneButton: {
    alignItems: "center",
    borderRadius: 16,
    justifyContent: "center",

    paddingVertical: 16,
    width: "100%",
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  optionLabel: {
    fontSize: 15,
  },
  optionLeft: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  optionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  optionsContainer: {
    marginTop: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
});

export { ThemePickerModal };
