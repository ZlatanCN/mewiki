import { useState, useEffect, useRef } from "react";
import {
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Keyboard,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardController,
  useKeyboardController,
} from "react-native-keyboard-controller";
import { useMessage } from "@/components/ui/message";
import { CatWithStats } from "@/types/cat";
import { EDITABLE_LOCATION_THEME } from "@/constants/theme";
import { useUpdateCatLocation } from "@/hooks/cat";

type EditableLocationProps = {
  cat: CatWithStats;
};

const EditableLocation = ({ cat }: EditableLocationProps) => {
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    isEditing: false,
    tempValue: cat.location_name,
  });
  const { enabled, setEnabled } = useKeyboardController();
  const inputRef = useRef<TextInput>(null);
  const lastTapRef = useRef<number>(0);
  const isSubmittingRef = useRef(false);
  const updateLocationMutation = useUpdateCatLocation(cat.id, {
    onSuccess: (data) => {
      message.success("位置更新成功");
      setState((prevState) => ({ ...prevState, isEditing: false }));
      Keyboard.dismiss();
    },
    onError: () => {
      message.error("位置更新失败，请重试");
      setState((prevState) => ({
        ...prevState,
        tempValue: cat.location_name,
      }));
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const colors =
    colorScheme === "dark"
      ? EDITABLE_LOCATION_THEME.dark
      : EDITABLE_LOCATION_THEME.light;

  const handleTap = async () => {
    const now = Date.now();
    const timeDelta = now - lastTapRef.current;

    if (timeDelta < 300) {
      if (!state.isEditing) {
        await KeyboardController.dismiss();
        setState((prevState) => ({
          ...prevState,
          isEditing: true,
          tempValue: cat.location_name,
        }));
      }
    }
    lastTapRef.current = now;
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current || updateLocationMutation.isPending) {
      return;
    }

    const trimmedValue = state.tempValue.trim();
    if (trimmedValue === "") {
      message.error("位置不能为空");
      setState((prevState) => ({ ...prevState, tempValue: cat.location_name }));
      return;
    }
    if (trimmedValue === cat.location_name) {
      setState((prevState) => ({ ...prevState, isEditing: false }));
      await KeyboardController.dismiss();
      return;
    }

    isSubmittingRef.current = true;
    updateLocationMutation.mutate(trimmedValue);
  };

  useEffect(() => {
    if (state.isEditing && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
        setEnabled(false);
      }, 100);
    } else {
      setEnabled(true);
    }
  }, [setEnabled, state.isEditing]);

  return (
    <>
      {state.isEditing ? (
        <View style={styles.locationRow}>
          <Ionicons
            color={colors.locationIcon}
            name="location-outline"
            size={16}
          />
          <TextInput
            editable={!updateLocationMutation.isPending}
            multiline={false}
            ref={inputRef}
            returnKeyType="done"
            selectTextOnFocus={true}
            style={[
              styles.locationInput,
              { color: colors.text, borderBottomColor: colors.inputBorder },
            ]}
            value={state.tempValue}
            onBlur={handleSubmit}
            onChangeText={(text) =>
              setState((prevState) => ({ ...prevState, tempValue: text }))
            }
            // onSubmitEditing={handleSubmit}
          />
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.locationRow}
          onPress={handleTap}
        >
          <Ionicons
            color={colors.locationIcon}
            name="location-outline"
            size={16}
          />
          <Text style={[styles.locationText, { color: colors.subtitle }]}>
            {cat.location_name}
          </Text>
        </TouchableOpacity>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
  },
  locationText: {
    fontSize: 15,
    flex: 1,
  },
  locationInput: {
    fontSize: 15,
    flex: 1,
    minHeight: 20,
    borderBottomWidth: 1,
    paddingBottom: 2,
  },
  spinner: {
    marginLeft: 8,
  },
});

export { EditableLocation };
