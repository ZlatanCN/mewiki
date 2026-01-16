import { createContext } from "react";

type MessageType = "success" | "warning" | "error" | "info";

type MessageItem = {
  id: string;
  text: string;
  type: MessageType;
  timestamp: number;
};

type MessageContextType = {
  messages: MessageItem[];
  addMessage: (type: MessageType, text: string) => void;
  removeMessage: (id: string) => void;
};

const MessageContext = createContext<MessageContextType>({
  messages: [],
  addMessage: () => {},
  removeMessage: () => {},
});

export { MessageContext, MessageItem, MessageType };
