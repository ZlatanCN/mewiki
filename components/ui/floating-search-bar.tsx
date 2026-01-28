import { useState, useRef, type Ref, useImperativeHandle } from "react";

import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useColorScheme,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
  UIManager,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { FLOATING_SEARCH_BAR_THEME } from "@/constants/theme";

type FloatingSearchBarRef = {
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

type FloatingSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  ref?: Ref<FloatingSearchBarRef>;
  isSearching: boolean;
};

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FloatingSearchBar = ({
  value,
  onChangeText,
  placeholder = "搜索猫咪...",
  ref,
  isSearching,
}: FloatingSearchBarProps) => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    searchValue: value,
  });
  const translateY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const isHidden = useRef(false);
  const inputRef = useRef<TextInput>(null);

  const theme =
    colorScheme === "dark"
      ? FLOATING_SEARCH_BAR_THEME.dark
      : FLOATING_SEARCH_BAR_THEME.light;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;
    if (currentY <= 0) {
      // 在顶部时显示
      if (isHidden.current) {
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
        isHidden.current = false;
      }
    } else if (diff > 5) {
      // 向上滑动隐藏
      if (!isHidden.current) {
        Animated.timing(translateY, {
          toValue: -100,
          duration: 200,
          useNativeDriver: true,
        }).start();
        isHidden.current = true;
      }
    } else if (diff < -5) {
      // 向下滑动显示
      if (isHidden.current) {
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
        isHidden.current = false;
      }
    }

    lastScrollY.current = currentY;
  };

  const handleChangeText = (text: string) => {
    setState((prevState) => ({
      ...prevState,
      searchValue: text,
    }));
    onChangeText(text);
  };

  const handleClear = () => {
    setState((prevState) => ({
      ...prevState,
      searchValue: "",
    }));
    onChangeText("");
  };

  useImperativeHandle(ref, () => ({
    handleScroll,
  }));

  return (
    <Animated.View
      pointerEvents={"box-none"}
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          transform: [{ translateY }],
        },
      ]}
    >
      <Pressable
        style={[styles.expandedContainer, { borderColor: theme.border }]}
        onPress={() => inputRef.current?.focus()}
      >
        <Ionicons color={theme.icon} name="search" size={20} />
        <TextInput
          importantForAutofill={"no"}
          placeholder={placeholder}
          placeholderTextColor={theme.placeholder}
          ref={inputRef}
          style={[styles.input, { color: theme.text }]}
          textAlignVertical="center"
          value={state.searchValue}
          onChangeText={handleChangeText}
        />

        {state.searchValue.length > 0 && (
          <TouchableOpacity
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={handleClear}
          >
            {isSearching ? (
              <ActivityIndicator />
            ) : (
              <Ionicons color={theme.clearIcon} name="close-circle" size={20} />
            )}
          </TouchableOpacity>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 4,
    paddingBottom: 4,
  },
  expandedContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  collapsedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
    height: "100%",
  },
});

export { FloatingSearchBar, FloatingSearchBarRef };
