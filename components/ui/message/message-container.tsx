import { StyleSheet } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { MessageItem } from "./message-context";
import { Message } from "./message";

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
    alignItems: "center",
    left: 0,
    paddingTop: 50,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 9999,
  },
});

export { MessageContainer };
