import * as React from "react";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useColorScheme,
  TextInputProps,
} from "react-native";
import { Control, Controller, FieldValues } from "react-hook-form";
import { Ionicons } from "@expo/vector-icons";
import { AUTH_THEME } from "@/constants/theme";

type FormInputProps = {
  control: Control<FieldValues>;
  name: string;
  label?: string;
  placeholder: string;
  icon: keyof typeof Ionicons.glyphMap;
  secureTextEntry?: boolean;
  enterKeyHint?: TextInputProps["enterKeyHint"];
  onSubmitEditing?: () => void;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  keyboardType?: TextInputProps["keyboardType"];
  editable?: boolean;
};

const FormInput = React.forwardRef<TextInput, FormInputProps>(
  (
    {
      control,
      name,
      label,
      placeholder,
      icon,
      secureTextEntry,
      enterKeyHint,
      onSubmitEditing,
      autoCapitalize,
      keyboardType,
      editable,
    },
    ref,
  ) => {
    const colorScheme = useColorScheme();
    const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;
    const [isFocused, setIsFocused] = useState(false);

    return (
      <View style={styles.inputWrapper}>
        {label && (
          <Text style={[styles.label, { color: colors.subtitle }]}>
            {label}
          </Text>
        )}
        <Controller
          control={control}
          name={name}
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: error
                      ? colors.error
                      : isFocused
                        ? "#F7A8B8"
                        : colors.inputBorder,
                    borderWidth: 1,
                  },
                ]}
              >
                <Ionicons
                  color={colors.subtitle}
                  name={icon}
                  size={20}
                  style={styles.inputIcon}
                />
                <TextInput
                  autoCapitalize={autoCapitalize}
                  editable={editable}
                  enterKeyHint={enterKeyHint}
                  keyboardType={keyboardType}
                  placeholder={placeholder}
                  placeholderTextColor={colors.subtitle + "80"}
                  ref={ref}
                  secureTextEntry={secureTextEntry}
                  style={[styles.input, { color: colors.text }]}
                  value={value}
                  onBlur={() => {
                    setIsFocused(false);
                    onBlur();
                  }}
                  onChangeText={onChange}
                  onFocus={() => setIsFocused(true)}
                  onSubmitEditing={onSubmitEditing}
                />
              </View>
              {error && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {error.message}
                </Text>
              )}
            </>
          )}
        />
      </View>
    );
  },
);

FormInput.displayName = "FormInput";

const styles = StyleSheet.create({
  errorText: {
    bottom: -18,
    fontSize: 12,
    fontWeight: "500",
    left: 8,
    position: "absolute",
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: "100%",
  },
  inputContainer: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 16,
    flexDirection: "row",
    height: 52,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputWrapper: {
    marginBottom: 24,
    position: "relative",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginBottom: 10,
    marginLeft: 4,
  },
});

export { FormInput };
