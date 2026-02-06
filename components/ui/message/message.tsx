import { useEffect } from "react";
import { StyleSheet, View, Text, useColorScheme } from "react-native";
import Animated, {
  withTiming,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  LinearTransition,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { MessageItem } from "@/components/ui/message/message-context";

type MessageProps = {
  item: MessageItem;
  onRemove: (id: string) => void;
};

const ICONS = {
  success: (
    <Ionicons color={"#00B894"} name="checkmark-circle-outline" size={24} />
  ),
  error: <Ionicons color={"#E17055"} name="close-circle-outline" size={24} />,
  warning: <Ionicons color={"#FDCB6E"} name="alert-circle-outline" size={24} />,
  info: (
    <Ionicons color={"#0984E3"} name="information-circle-outline" size={24} />
  ),
} as const;

const COLORS = {
  light: {
    background: "#fff",
    text: "#000",
  },
  dark: {
    background: "#000",
    text: "#fff",
  },
} as const;

const exiting = (values: any) => {
  "worklet";
  return {
    initialValues: {
      opacity: 1,
      transform: [{ translateY: 0 }],
    },
    animations: {
      opacity: withTiming(0, {
        duration: 350,
        easing: Easing.in(Easing.cubic),
      }),
      transform: [
        {
          translateY: withTiming(-20, {
            duration: 350,
            easing: Easing.in(Easing.cubic),
          }),
        },
      ],
    },
  };
};

const Message = ({ item, onRemove }: MessageProps) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-20);
  const colorScheme = useColorScheme();

  const icon = ICONS[item.type];
  const colors = colorScheme === "dark" ? COLORS.dark : COLORS.light;

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withTiming(0, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });

    const timer = setTimeout(() => {
      onRemove(item.id);
    }, 3000);

    return () => clearTimeout(timer);
  }, [item.id, onRemove, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.messageContainer}>
      <Animated.View
        exiting={exiting}
        layout={LinearTransition}
        style={[
          styles.content,
          { backgroundColor: colors.background },
          animatedStyle,
        ]}
      >
        <View style={styles.iconWrapper}>{icon}</View>
        <Text style={[styles.text, { color: colors.text }]}>{item.text}</Text>
      </Animated.View>
    </View>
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
  iconWrapper: {
    marginRight: 12,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export { Message };
