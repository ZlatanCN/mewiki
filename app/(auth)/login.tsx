import { useRef, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useMessage } from "@/components/ui/message";
import { AUTH_THEME } from "@/constants/theme";

type LoginPageState = {
  email: string;
  password: string;
  isLoading: boolean;
  errors: {
    email?: string;
    password?: string;
  };
};

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const passwordInputRef = useRef<TextInput>(null);
  const [state, setState] = useState<LoginPageState>({
    email: "",
    password: "",
    isLoading: false,
    errors: {},
  });

  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const validateField = (
    field: "email" | "password",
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

    return undefined;
  };

  const updateField = (field: "email" | "password", value: string) => {
    setState((prev) => ({
      ...prev,
      [field]: value,
      errors: {
        ...prev.errors,
        [field]: validateField(field, value),
      },
    }));
  };

  const hasError = (field: "email" | "password") => {
    return !!state.errors[field];
  };

  const getErrorText = (field: "email" | "password") => {
    return state.errors[field];
  };

  const getInputStyle = (field: "email" | "password") => ({
    ...styles.input,
    borderColor: hasError(field) ? colors.inputBorderError : colors.inputBorder,
  });

  const handleLogin = async () => {
    const emailError = validateField("email", state.email);
    const passwordError = validateField("password", state.password);

    if (emailError || passwordError) {
      setState((prev) => ({
        ...prev,
        errors: { email: emailError, password: passwordError },
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: state.email,
        password: state.password,
      });

      if (error) {
        let errorMessage = error.message;
        if (error.message.includes("credential")) {
          errorMessage = "邮箱或密码错误";
        } else if (error.message.includes("Network")) {
          errorMessage = "网络错误，请重试";
        } else if (error.message.includes("Email")) {
          errorMessage = "邮箱尚未验证，请查收验证邮件";
        }
        message.error(errorMessage);
      } else {
        message.success("登录成功！");
        setTimeout(() => {
          router.replace("/(tabs)/home");
        }, 1000);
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
            欢迎回来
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
              enterKeyHint="done"
              placeholder="密码"
              placeholderTextColor={colors.subtitle}
              ref={passwordInputRef}
              returnKeyType="done"
              secureTextEntry={true}
              style={[
                getInputStyle("password"),
                { backgroundColor: colors.input, color: colors.text },
              ]}
              value={state.password}
              onChangeText={(text) => updateField("password", text)}
              onSubmitEditing={handleLogin}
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

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={state.isLoading}
            style={[
              styles.button,
              { backgroundColor: colors.button },
              state.isLoading && { backgroundColor: colors.buttonDisabled },
            ]}
            onPress={handleLogin}
          >
            {state.isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>登录</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => router.replace("/(auth)/register")}
          >
            <Text style={[styles.switchText, { color: colors.switchText }]}>
              还没有账号？点击注册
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

export default LoginPage;
