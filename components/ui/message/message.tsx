import {
  MessageItem,
  MessageType,
} from "@/components/ui/message/message-context";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, Text } from "react-native";

type MessageProps = {
  item: MessageItem;
  onRemove: (id: string) => void;
};

const THEMES: Record<
  MessageType,
  {
    bg: string;
    text: string;
    icon: string;
  }
> = {
  success: { bg: "#00B894", text: "#fff", icon: "✓" },
  error: { bg: "#E17055", text: "#fff", icon: "✗" },
  warning: { bg: "#FDCB6E", text: "#2D3436", icon: "⚠" },
  info: { bg: "#0984E3", text: "#fff", icon: "ℹ" },
};

const Message = ({ item, onRemove }: MessageProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const theme = THEMES[item.type];

  useEffect(() => {
    // 进入动画：从透明到显示
    Animated.timing(opacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // 3秒后执行退出动画并移除
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        onRemove(item.id); // 动画完成后移除
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [opacity, item.id, onRemove]);

  return (
    <Animated.View style={[styles.messageContainer, { opacity }]}>
      <View style={[styles.content, { backgroundColor: theme.bg }]}>
        <Text style={[styles.icon, { color: theme.text }]}>{theme.icon}</Text>
        <Text style={[styles.text, { color: theme.text }]}>{item.text}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export { Message };
