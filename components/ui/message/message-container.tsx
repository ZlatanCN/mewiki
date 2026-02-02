import { StyleSheet } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { MessageItem } from "@/components/ui/message/message-context";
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
    <Animated.View layout={LinearTransition} style={styles.container}>
      {messages.map((item) => (
        <Message item={item} key={item.id} onRemove={removeMessage} />
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingTop: 50,
    zIndex: 9999,
  },
});

export { MessageContainer };
