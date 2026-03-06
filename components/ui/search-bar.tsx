import { useState, useRef } from "react";
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/contexts";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  isSearching: boolean;
};

const SearchBar = ({
  value,
  onChangeText,
  placeholder = "搜索猫咪名字、位置或描述...",
  isSearching,
}: SearchBarProps) => {
  const { theme } = useTheme();
  const t = theme.searchBar;
  const [state, setState] = useState({
    searchValue: value,
  });
  const inputRef = useRef<TextInput>(null);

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
    <Animated.View pointerEvents={"box-none"} style={[styles.container]}>
      <Pressable
        style={[styles.expandedContainer, { borderColor: t.border }]}
        onPress={() => inputRef.current?.focus()}
      >
        <Ionicons color={t.icon} name="search" size={20} />
        <TextInput
          importantForAutofill={"no"}
          placeholder={placeholder}
          placeholderTextColor={t.placeholder}
          ref={inputRef}
          style={[styles.input, { color: t.text }]}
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
              <ActivityIndicator color={t.indicator} />
            ) : (
              <Ionicons color={t.clearIcon} name="close-circle" size={20} />
            )}
          </TouchableOpacity>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {},
  expandedContainer: {
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    height: 50,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: "100%",
    paddingVertical: 0,
  },
});

export { SearchBar };
