import {
  useColorScheme,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRef, useEffect } from "react";
import { Feather } from "@expo/vector-icons";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { COMMENT_INPUT_THEME } from "@/constants/theme";

type CommentInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  replyingToName?: string;
  isPending: boolean;
  onCancelReply: () => void;
};

const CommentInput = ({
  value,
  onChangeText,
  onSubmit,
  replyingToName,
  isPending,
  onCancelReply,
}: CommentInputProps) => {
  const colorScheme = useColorScheme();
  const localRef = useRef<TextInput>(null);

  const theme =
    colorScheme === "dark"
      ? COMMENT_INPUT_THEME.dark
      : COMMENT_INPUT_THEME.light;

  const handleCancelReply = () => {
    onCancelReply();
    localRef.current?.blur();
  };

  useKeyboardHandler({
    onStart: (e) => {
      "worklet";
      const willKeyboardDismiss = e.progress === 0;
      if (willKeyboardDismiss) {
        scheduleOnRN(handleCancelReply);
      }
    },
  });

  useEffect(() => {
    if (replyingToName) {
      localRef.current?.focus();
    }
  }, [replyingToName]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.container, borderTopColor: theme.inputBorder },
      ]}
    >
      <View style={styles.inputRow}>
        <TextInput
          multiline={true}
          placeholder={
            replyingToName ? `回复@${replyingToName}` : "说点什么..."
          }
          placeholderTextColor={theme.subtitle}
          ref={localRef}
          style={[
            styles.textInput,
            {
              color: theme.text,
              backgroundColor: theme.inputBackground,
            },
          ]}
          value={value}
          onBlur={onCancelReply}
          onChangeText={onChangeText}
        />
        <TouchableOpacity
          disabled={isPending}
          style={[styles.sendButton, { backgroundColor: theme.sendButton }]}
          onPress={onSubmit}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Feather color="#fff" name="send" size={18} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    minHeight: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
});

export { CommentInput };
