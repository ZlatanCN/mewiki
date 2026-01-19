import { useRef, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useMessage } from "@/components/ui/message";
import { AUTH_THEME } from "@/constants/theme";

type RegisterPageState = {
  email: string;
  password: string;
  confirmPassword: string;
  isLoading: boolean;
  errors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
  };
};

const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const [state, setState] = useState<RegisterPageState>({
    email: "",
    password: "",
    confirmPassword: "",
    isLoading: false,
    errors: {},
  });

  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const validateField = (
    field: "email" | "password" | "confirmPassword",
    value: string,
  ): string | undefined => {
    if (field === "email") {
      if (!value.trim()) return "请填写邮箱";
      if (!/\S+@\S+\.\S+/.test(value)) return "请输入有效的邮箱地址";
    }

    if (field === "password") {
      if (!value) return "请填写密码";
      if (value.length < 8) return "密码至少需要8位";
    }

    if (field === "confirmPassword") {
      if (!value) return "请确认密码";
      if (value !== state.password) return "两次输入的密码不一致";
    }

    return undefined;
  };

  const updateField = (
    field: "email" | "password" | "confirmPassword",
    value: string,
  ) => {
    setState((prev) => ({
      ...prev,
      [field]: value,
      errors: {
        ...prev.errors,
        [field]: validateField(field, value),
      },
    }));
  };

  const hasError = (field: "email" | "password" | "confirmPassword") => {
    return !!state.errors[field];
  };

  const getErrorText = (field: "email" | "password" | "confirmPassword") => {
    return state.errors[field];
  };

  const getInputStyle = (field: "email" | "password" | "confirmPassword") => ({
    ...styles.input,
    borderColor: hasError(field) ? colors.inputBorderError : colors.inputBorder,
  });

  const handleRegister = async () => {
    const emailError = validateField("email", state.email);
    const passwordError = validateField("password", state.password);
    const confirmPasswordError = validateField(
      "confirmPassword",
      state.confirmPassword,
    );

    if (emailError || passwordError || confirmPasswordError) {
      setState((prev) => ({
        ...prev,
        errors: {
          email: emailError,
          password: passwordError,
          confirmPassword: confirmPasswordError,
        },
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const { data, error } = await supabase.auth.signUp({
        email: state.email,
        password: state.password,
      });

      if (error) {
        let errorMessage = error.message;
        if (error.message.includes("Network")) {
          errorMessage = "网络错误，请重试";
        }
        message.error(errorMessage);
      } else if (data.session == null) {
        message.error("该邮箱已被注册");
      } else {
        message.success("注册成功！请查看邮箱完成验证");
        setTimeout(() => {
          router.replace("/(auth)/login");
        }, 1500);
      }
    } catch {
      message.error("网络错误，请重试");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container, { backgroundColor: colors.container }]}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.title }]}>🐱 Mewiki</Text>
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            加入猫咪保护社区
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              enterKeyHint="next"
              inputMode={"email"}
              placeholder="邮箱地址"
              placeholderTextColor={colors.subtitle}
              returnKeyType="next"
              style={[
                getInputStyle("email"),
                { backgroundColor: colors.input, color: colors.text },
              ]}
              value={state.email}
              onChangeText={(text) => updateField("email", text)}
              onSubmitEditing={() => passwordInputRef.current?.focus()}
            />
            <View
              style={
                hasError("email") ? styles.errorContainer : styles.errorSpacer
              }
            >
              {getErrorText("email") && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {getErrorText("email")}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              autoComplete="password"
              enterKeyHint="next"
              placeholder="密码"
              placeholderTextColor={colors.subtitle}
              ref={passwordInputRef}
              returnKeyType="next"
              secureTextEntry={true}
              style={[
                getInputStyle("password"),
                { backgroundColor: colors.input, color: colors.text },
              ]}
              value={state.password}
              onChangeText={(text) => updateField("password", text)}
              onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
            />
            <View
              style={
                hasError("password")
                  ? styles.errorContainer
                  : styles.errorSpacer
              }
            >
              {getErrorText("password") && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {getErrorText("password")}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              autoComplete="password"
              enterKeyHint="done"
              placeholder="确认密码"
              placeholderTextColor={colors.subtitle}
              ref={confirmPasswordInputRef}
              returnKeyType="done"
              secureTextEntry={true}
              style={[
                getInputStyle("confirmPassword"),
                { backgroundColor: colors.input, color: colors.text },
              ]}
              value={state.confirmPassword}
              onChangeText={(text) => updateField("confirmPassword", text)}
              onSubmitEditing={handleRegister}
            />
            <View
              style={
                hasError("confirmPassword")
                  ? styles.errorContainer
                  : styles.errorSpacer
              }
            >
              {getErrorText("confirmPassword") && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {getErrorText("confirmPassword")}
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={state.isLoading}
            style={[
              styles.button,
              { backgroundColor: colors.button },
              state.isLoading && { backgroundColor: colors.buttonDisabled },
            ]}
            onPress={handleRegister}
          >
            {state.isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>注册</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => router.replace("/(auth)/login")}
          >
            <Text style={[styles.switchText, { color: colors.switchText }]}>
              已有账号？点击登录
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    padding: 24,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  inputContainer: {
    flexDirection: "column",
    gap: 4,
    height: 72,
  },
  button: {
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  buttonDisabled: {},
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  switchButton: {
    alignItems: "center",
  },
  switchText: {
    fontSize: 14,
  },
  errorText: {
    fontSize: 12,
  },
  errorContainer: {
    minHeight: 16,
    marginBottom: 4,
  },
  errorSpacer: {
    height: 16,
    marginBottom: 4,
  },
});

export default RegisterPage;
