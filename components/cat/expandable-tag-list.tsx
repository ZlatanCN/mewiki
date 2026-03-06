import { ReactNode, useEffect, useRef, useState } from "react";
import {
  Animated,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/contexts";

type ExpandableTagListProps = {
  children: ReactNode;
  maxRows?: number;
};

const ESTIMATED_ROW_HEIGHT = 42;

const ExpandableTagList = ({
  children,
  maxRows = 2,
}: ExpandableTagListProps) => {
  const [state, setState] = useState({
    expanded: false,
    contentHeight: 0,
    shouldCollapse: false,
  });
  const { theme } = useTheme();
  const listTheme = theme.expandableTagList;
  const animatedHeight = useRef(
    new Animated.Value(ESTIMATED_ROW_HEIGHT),
  ).current;
  const maxHeight = maxRows * ESTIMATED_ROW_HEIGHT;

  const onContentLayout = (e: LayoutChangeEvent) => {
    const { height } = e.nativeEvent.layout;

    if (height === state.contentHeight) {
      return;
    }

    setState((prevState) => ({
      ...prevState,
      contentHeight: height + 12,
      shouldCollapse: height > maxHeight,
    }));
  };

  useEffect(() => {
    // 执行高度切换动画
    Animated.timing(animatedHeight, {
      toValue: state.expanded
        ? state.contentHeight
        : state.shouldCollapse
          ? maxHeight
          : state.contentHeight,
      duration: 250,
      useNativeDriver: false, // 高度动画不支持原生驱动
    }).start();
  }, [
    animatedHeight,
    maxHeight,
    state.contentHeight,
    state.expanded,
    state.shouldCollapse,
  ]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ height: animatedHeight, overflow: "hidden" }}>
        <View style={styles.tagsRow} onLayout={onContentLayout}>
          {children}
        </View>
      </Animated.View>

      {state.shouldCollapse && (
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.toggle}
          onPress={() =>
            setState((prevState) => ({
              ...prevState,
              expanded: !state.expanded,
            }))
          }
        >
          <Text style={[styles.toggleText, { color: listTheme.subtitle }]}>
            {state.expanded ? "收起" : "更多"}
          </Text>
          <Ionicons
            color={listTheme.subtitle}
            name={state.expanded ? "chevron-up" : "chevron-down"}
            size={14}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  toggle: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 4,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

export { ExpandableTagList };
