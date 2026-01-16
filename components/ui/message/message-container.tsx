import { MessageItem } from "@/components/ui/message/message-context";
import { View, StyleSheet } from "react-native";
import { Message } from "@/components/ui/message/message";

type MessageContainerProps = {
  messages: MessageItem[];
  removeMessage: (id: string) => void;
};

const MessageContainer = ({
  messages,
  removeMessage,
}: MessageContainerProps) => {
  return (
    <View style={styles.container}>
      {messages.map((item) => (
        <Message key={item.id} item={item} onRemove={removeMessage} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingTop: 50, // 状态栏下方
    zIndex: 9999,
  },
});

export { MessageContainer };
