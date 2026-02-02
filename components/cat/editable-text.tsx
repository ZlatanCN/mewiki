import { useState, useEffect, useRef } from "react";
import {
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Keyboard,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardController,
  useKeyboardController,
} from "react-native-keyboard-controller";
import { useMessage } from "@/components/ui/message";
import { EDITABLE_TEXT_THEME } from "@/constants/theme";

type EditableTextProps = {
  value: string;
  onUpdate: (newValue: string) => Promise<void> | void;
  icon?: keyof typeof Ionicons.glyphMap;
  placeholder?: string;
  isPending?: boolean;
  allowEmpty?: boolean;
  multiline?: boolean;
};

const EditableText = ({
  value,
  onUpdate,
  icon,
  placeholder = "点击编辑...",
  isPending = false,
  allowEmpty = false,
  multiline = false,
}: EditableTextProps) => {
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    isEditing: false,
    tempValue: value,
  });
  const { setEnabled } = useKeyboardController();
  const inputRef = useRef<TextInput>(null);
  const lastTapRef = useRef<number>(0);
  const isSubmittingRef = useRef(false);

  // 内部集成主题颜色
  const colors =
    colorScheme === "dark"
      ? EDITABLE_TEXT_THEME.dark
      : EDITABLE_TEXT_THEME.light;

  const handleTap = async () => {
    const now = Date.now();
    const timeDelta = now - lastTapRef.current;

    if (timeDelta < 300) {
      if (!state.isEditing) {
        await KeyboardController.dismiss();
        setState((prev) => ({ ...prev, isEditing: true, tempValue: value }));
      }
    }
    lastTapRef.current = now;
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current || isPending) return;

    const trimmedValue = state.tempValue.trim();

    if (!allowEmpty && trimmedValue === "") {
      message.error("内容不能为空");
      setState((prev) => ({ ...prev, tempValue: value }));
      return;
    }

    if (trimmedValue === value) {
      setState((prev) => ({ ...prev, isEditing: false }));
      return;
    }

    try {
      isSubmittingRef.current = true;
      await onUpdate(trimmedValue);
      setState((prev) => ({ ...prev, isEditing: false }));
    } catch {
      setState((prev) => ({ ...prev, tempValue: value }));
    } finally {
      isSubmittingRef.current = false;
      Keyboard.dismiss();
    }
  };

  useEffect(() => {
    if (state.isEditing && inputRef.current) {
      // 延迟聚焦确保键盘控制器就绪
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        setEnabled(false);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setEnabled(true);
    }
  }, [setEnabled, state.isEditing]);

  return (
    <View
      style={[
        multiline ? styles.multilineContainer : styles.singlelineContainer,
        multiline && { backgroundColor: colors.multilineBg }, // 使用主题背景色
      ]}
    >
      <View style={styles.headerRow}>
        {icon && (
          <Ionicons
            color={colors.locationIcon}
            name={icon as any}
            size={16}
            style={styles.icon}
          />
        )}
      </View>

      {state.isEditing ? (
        <TextInput
          editable={!isPending}
          multiline={multiline}
          placeholder={placeholder}
          placeholderTextColor={colors.subtitle}
          ref={inputRef}
          returnKeyType={multiline ? "default" : "done"}
          selectTextOnFocus={true}
          style={[
            multiline ? styles.multilineInput : styles.singlelineInput,
            {
              color: colors.text,
              borderBottomColor: state.isEditing
                ? colors.inputBorder
                : "transparent",
            },
          ]}
          value={state.tempValue}
          onBlur={handleSubmit}
          onChangeText={(text) =>
            setState((prev) => ({ ...prev, tempValue: text }))
          }
          // onSubmitEditing={multiline ? undefined : handleSubmit}
        />
      ) : (
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.touchArea}
          onPress={handleTap}
        >
          <Text
            style={[
              multiline ? styles.multilineText : styles.singlelineText,
              { color: value ? colors.text : colors.subtitle },
            ]}
          >
            {value || placeholder}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // 单行模式 (位置/标题)
  singlelineContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    minHeight: 24,
  },
  singlelineText: {
    fontSize: 15,
    lineHeight: 20,
  },
  singlelineInput: {
    fontSize: 15,
    flex: 1,
    borderBottomWidth: 1,
    lineHeight: 20,
  },

  // 多行模式 (描述/备注)
  multilineContainer: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.02)", // 轻微背景色区分内容区
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  editHint: {
    fontSize: 11,
    opacity: 0.6,
    fontWeight: "600",
  },
  multilineText: {
    fontSize: 15,
    lineHeight: 24,
  },
  multilineInput: {
    fontSize: 15,
    lineHeight: 24,
  },

  // 公用
  icon: {
    marginRight: 6,
  },
  touchArea: {
    flex: 1,
  },
});

export { EditableText };
