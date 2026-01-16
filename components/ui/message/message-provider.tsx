import { ReactNode, useContext, useState } from "react";
import {
  MessageContext,
  MessageItem,
  MessageType,
} from "@/components/ui/message/message-context";
import { MessageContainer } from "@/components/ui/message/message-container";

type MessageProviderProps = {
  children: ReactNode;
};

const MessageProvider = ({ children }: MessageProviderProps) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);

  const addMessage = (type: MessageType, text: string) => {
    const now = Date.now();
    const id = now.toString();

    setMessages((prevState) => [
      ...prevState,
      { id, type, text, timestamp: now },
    ]);
  };

  const removeMessage = (id: string) => {
    setMessages((prevState) =>
      prevState.filter((message) => message.id !== id),
    );
  };

  return (
    <MessageContext.Provider
      value={{
        messages,
        addMessage,
        removeMessage,
      }}
    >
      {children}
      <MessageContainer messages={messages} removeMessage={removeMessage} />
    </MessageContext.Provider>
  );
};

const useMessage = () => {
  const context = useContext(MessageContext);

  if (!context) {
    throw new Error("useMessage must be used within a MessageProvider");
  }

  return {
    success: (text: string) => context.addMessage("success", text),
    error: (text: string) => context.addMessage("error", text),
    warning: (text: string) => context.addMessage("warning", text),
    info: (text: string) => context.addMessage("info", text),
  };
};

export { MessageProvider, useMessage };
