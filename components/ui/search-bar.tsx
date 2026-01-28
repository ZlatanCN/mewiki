import { useState, useRef } from "react";

import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useColorScheme,
  Platform,
  UIManager,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SEARCH_BAR_THEME } from "@/constants/theme";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  isSearching: boolean;
};

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SearchBar = ({
  value,
  onChangeText,
  placeholder = "搜索猫咪...",
  isSearching,
}: SearchBarProps) => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    searchValue: value,
  });
  const inputRef = useRef<TextInput>(null);

  const theme =
    colorScheme === "dark" ? SEARCH_BAR_THEME.dark : SEARCH_BAR_THEME.light;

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

  return (
    <Animated.View
      pointerEvents={"box-none"}
      style={[styles.container, { backgroundColor: theme.background }]}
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

export { SearchBar };
