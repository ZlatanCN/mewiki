import { useState } from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from "react-native-reanimated";
import { selectionAsync } from "expo-haptics";
import { ANIMATED_SEGMENTED_CONTROL_THEME } from "@/constants/theme";

type Tab = {
  key: string;
  label: string;
};

type AnimatedSegmentedControlProps = {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
  disabled?: boolean;
};

const AnimatedSegmentedControl = ({
  tabs,
  activeKey,
  onChange,
  disabled = false,
}: AnimatedSegmentedControlProps) => {
  const colorScheme = useColorScheme();
  const theme =
    colorScheme === "dark"
      ? ANIMATED_SEGMENTED_CONTROL_THEME.dark
      : ANIMATED_SEGMENTED_CONTROL_THEME.light;

  const activeIndex = tabs.findIndex((tab) => tab.key === activeKey);
  const [containerWidth, setContainerWidth] = useState(0);

  const handleTabPress = async (key: string) => {
    if (disabled) return;
    await selectionAsync();
    onChange(key);
  };

  const handleContainerLayout = (event: {
    nativeEvent: { layout: { width: number } };
  }) => {
    const { width } = event.nativeEvent.layout;
    if (width > 0) setContainerWidth(width);
  };

  const tabWidth = containerWidth / tabs.length || 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          borderColor: theme.border,
        },
      ]}
      onLayout={handleContainerLayout}
    >
      {containerWidth > 0 && (
        <AnimatedThumb
          activeIndex={activeIndex}
          tabWidth={tabWidth}
          theme={theme}
        />
      )}
      {tabs.map((tab, index) => (
        <TabContent
          activeIndex={activeIndex}
          disabled={disabled}
          index={index}
          isActive={tab.key === activeKey}
          key={tab.key}
          label={tab.label}
          theme={theme}
          onPress={() => handleTabPress(tab.key)}
        />
      ))}
    </View>
  );
};

type TabContentProps = {
  label: string;
  isActive: boolean;
  disabled: boolean;
  theme: (typeof ANIMATED_SEGMENTED_CONTROL_THEME)[keyof typeof ANIMATED_SEGMENTED_CONTROL_THEME];
  index: number;
  activeIndex: number;
  onPress: () => void;
};

const TabContent = ({
  label,
  isActive,
  disabled,
  theme,
  index,
  activeIndex,
  onPress,
}: TabContentProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const isActiveTab = index === activeIndex;
    return {
      transform: [
        { scale: withTiming(isActiveTab ? 1 : 0.96, { duration: 250 }) },
      ],
      opacity: withTiming(isActiveTab ? 1 : 0.7, { duration: 250 }),
    };
  });

  return (
    <Pressable disabled={disabled} style={styles.tab} onPress={onPress}>
      <Animated.View style={animatedStyle}>
        <Text
          style={[
            styles.tabText,
            {
              color: isActive ? theme.textActive : theme.text,
              fontWeight: isActive ? "600" : "400",
            },
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

type AnimatedThumbProps = {
  theme: (typeof ANIMATED_SEGMENTED_CONTROL_THEME)[keyof typeof ANIMATED_SEGMENTED_CONTROL_THEME];
  tabWidth: number;
  activeIndex: number;
};

const AnimatedThumb = ({
  theme,
  tabWidth,
  activeIndex,
}: AnimatedThumbProps) => {
  const position = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
    width: tabWidth - 6,
  }));

  position.value = withTiming(activeIndex * tabWidth, { duration: 250 });

  return (
    <Animated.View
      style={[
        styles.thumb,
        animatedStyle,
        { backgroundColor: theme.thumbBackground },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    height: 40,
    // padding: 2,
    position: "relative",
  },
  tab: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    zIndex: 1,
  },
  tabText: {
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
  thumb: {
    borderRadius: 8,
    bottom: 2,
    left: 2,
    position: "absolute",
    top: 2,
    zIndex: 0,
  },
});

export { AnimatedSegmentedControl };
