import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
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

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const [state, setState] = useState<LoginPageState>({
    email: "",
    password: "",
    isLoading: false,
    errors: {},
  });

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
    borderColor: hasError(field) ? "#FF6B6B" : "#E1E8ED",
  });

  const handleLogin = async () => {
    // 最终表单验证
    const emailError = validateField("email", state.email);
    const passwordError = validateField("password", state.password);

    if (emailError || passwordError) {
      setState((prev) => ({
        ...prev,
        errors: { email: emailError, password: passwordError },
      }));
      return;
    }

    // 设置loading状态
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
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>🐱 Mewiki</Text>
        <Text style={styles.subtitle}>欢迎回来</Text>

        <View
          style={{
            flexDirection: "column",
            gap: 4,
            height: 72,
          }}
        >
          <TextInput
            style={getInputStyle("email")}
            placeholder="邮箱地址"
            value={state.email}
            onChangeText={(text) => updateField("email", text)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <View
            style={
              hasError("email") ? styles.errorContainer : styles.errorSpacer
            }
          >
            {getErrorText("email") && (
              <Text style={styles.errorText}>{getErrorText("email")}</Text>
            )}
          </View>
        </View>

        <View
          style={{
            flexDirection: "column",
            gap: 4,
            height: 72,
          }}
        >
          <TextInput
            style={getInputStyle("password")}
            placeholder="密码"
            value={state.password}
            onChangeText={(text) => updateField("password", text)}
            secureTextEntry
            autoComplete="password"
          />
          <View
            style={
              hasError("password") ? styles.errorContainer : styles.errorSpacer
            }
          >
            {getErrorText("password") && (
              <Text style={styles.errorText}>{getErrorText("password")}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, state.isLoading && styles.buttonDisabled]}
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
          <Text style={styles.switchText}>还没有账号？点击注册</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F3",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#fff",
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
    color: "#2D3436",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    color: "#636E72",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    textAlignVertical: "center",
    backgroundColor: "#fff",
    includeFontPadding: false,
  },
  button: {
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: "#FFB6B6",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  switchButton: {
    alignItems: "center",
  },
  switchText: {
    color: "#4ECDC4",
    fontSize: 14,
  },
  errorText: {
    color: "#FF6B6B",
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
