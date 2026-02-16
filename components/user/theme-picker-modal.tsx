import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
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
import Ionicons from "@expo/vector-icons/Ionicons";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useEffect } from "react";
import { useThemeStore, Theme } from "@/stores";
import { THEME_PICKER_MODAL_THEME } from "@/constants/theme";

const SHEET_OFFSCREEN = 1000;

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
  const colorScheme = useColorScheme();
  const themePreference = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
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
      ? THEME_PICKER_MODAL_THEME.dark
      : THEME_PICKER_MODAL_THEME.light;

  const finishClose = () => {
    onClose();
  };

  const closeWithAnimation = () => {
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

  const handleSelect = (value: Theme) => {
    setTheme(value);
  };

  const handleConfirm = async () => {
    await notificationAsync(NotificationFeedbackType.Success);
    closeWithAnimation();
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
  }, [visible, translateY, overlayOpacity]);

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
                      onPress={() => handleSelect(option.value)}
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
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
    width: "100%",
  },
  doneButton: {
    alignItems: "center",
    borderRadius: 16,
    justifyContent: "center",
    marginTop: 24,
    paddingVertical: 16,
    width: "100%",
  },
  doneButtonText: { fontSize: 16, fontWeight: "700" },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 20,
    width: 36,
  },
  fullscreen: { flex: 1, justifyContent: "flex-end" },
  optionLabel: { fontSize: 15 },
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
  optionsContainer: { marginTop: 8 },
  overlay: { flex: 1 },
  title: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
});

export { ThemePickerModal };
