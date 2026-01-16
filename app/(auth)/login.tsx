import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
} from "react-native";
import { supabase } from "@/utils/supabase";
import { useRouter } from "expo-router";
import { useMessage } from "@/components/ui/message";

type LoginPageState = {
  email: string;
  password: string;
  isLoading: boolean;
  errors: {
    email?: string;
    password?: string;
  };
};

const COLORS = {
  light: {
    container: "#FFF8F3",
    card: "#fff",
    input: "#fff",
    inputBorder: "#E1E8ED",
    inputBorderError: "#FF6B6B",
    title: "#2D3436",
    subtitle: "#636E72",
    text: "#2D3436",
    error: "#FF6B6B",
    button: "#FF6B6B",
    buttonDisabled: "#FFB6B6",
    switchText: "#4ECDC4",
  },
  dark: {
    container: "#1A1A2E",
    card: "#16213E",
    input: "#0F3460",
    inputBorder: "#4A5568",
    inputBorderError: "#FF6B6B",
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
    text: "#E8E8E8",
    error: "#FF6B6B",
    button: "#E94560",
    buttonDisabled: "#8B3A3A",
    switchText: "#4ECDC4",
  },
};

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState<LoginPageState>({
    email: "",
    password: "",
    isLoading: false,
    errors: {},
  });

  const colors = colorScheme === "dark" ? COLORS.dark : COLORS.light;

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
        const errorMessage = error.message.includes("credential")
          ? "邮箱或密码错误"
          : error.message;
        message.error(errorMessage);
      } else {
        message.success("登录成功！");
      }
    } catch (error) {
      message.error("网络错误，请重试");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.container }]}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.title, { color: colors.title }]}>🐱 Mewiki</Text>
        <Text style={[styles.subtitle, { color: colors.subtitle }]}>
          欢迎回来
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={[
              getInputStyle("email"),
              { backgroundColor: colors.input, color: colors.text },
            ]}
            placeholder="邮箱地址"
            value={state.email}
            onChangeText={(text) => updateField("email", text)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholderTextColor={colors.subtitle}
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
            style={[
              getInputStyle("password"),
              { backgroundColor: colors.input, color: colors.text },
            ]}
            placeholder="密码"
            value={state.password}
            onChangeText={(text) => updateField("password", text)}
            secureTextEntry
            autoComplete="password"
            placeholderTextColor={colors.subtitle}
          />
          <View
            style={
              hasError("password") ? styles.errorContainer : styles.errorSpacer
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
          style={[
            styles.button,
            { backgroundColor: colors.button },
            state.isLoading && { backgroundColor: colors.buttonDisabled },
          ]}
          onPress={handleLogin}
          disabled={state.isLoading}
          activeOpacity={0.8}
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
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
