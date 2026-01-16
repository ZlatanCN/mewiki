import { useReducer, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  View,
} from "react-native";
import { supabase } from "@/utils/supabase";
import { useRouter } from "expo-router";
import { initialState, loginReducer } from "@/app/(auth)/login.reducer";
import { useMessage } from "@/components/ui/message";

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const [state, dispatch] = useReducer(loginReducer, initialState);

  // 动态输入框样式：错误时边框变红变粗
  const getInputStyle = (hasError: boolean) => ({
    ...styles.input,
    borderColor: hasError ? "#FF6B6B" : "#E1E8ED",
  });

  const isLoading = state.status === "loading";
  const hasEmailError =
    state.status === "error" && state.error.type === "email";
  const hasPasswordError =
    state.status === "error" && state.error.type === "password";
  const hasGeneralError =
    state.status === "error" && state.error.type === "general";

  const handleLogin = async () => {
    if (!state.email) {
      dispatch({
        type: "ERROR",
        payload: { type: "email", message: "请填写邮箱" },
      });
      return;
    }

    if (!state.password) {
      dispatch({
        type: "ERROR",
        payload: { type: "password", message: "请填写密码" },
      });
      return;
    }

    if (state.password.length < 6) {
      dispatch({
        type: "ERROR",
        payload: { type: "password", message: "密码至少需要6位" },
      });
      return;
    }

    dispatch({ type: "SUBMIT" });

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: state.email,
        password: state.password,
      });

      if (error) {
        dispatch({
          type: "ERROR",
          payload: {
            type: "general",
            message: error.message.includes("credential")
              ? "邮箱或密码错误"
              : error.message,
          },
        });
        message.error(
          error.message.includes("credential")
            ? "邮箱或密码错误"
            : error.message,
        );
      } else {
        dispatch({ type: "SUCCESS" });
      }
      // 登录成功后，路由会自动跳转（由 _layout.tsx 处理）
    } catch (error) {
      Alert.alert("错误", "操作失败，请重试");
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
            marginBottom: 8,
          }}
        >
          <TextInput
            style={getInputStyle(hasEmailError || hasGeneralError)}
            placeholder="邮箱地址"
            value={state.email}
            onChangeText={(text) =>
              dispatch({ type: "SET_EMAIL", payload: text })
            }
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <View
            style={hasEmailError ? styles.errorContainer : styles.errorSpacer}
          >
            {hasEmailError && (
              <Text style={styles.errorText}>{state.error.message}</Text>
            )}
          </View>
        </View>

        <View
          style={{
            flexDirection: "column",
            gap: 4,
          }}
        >
          <TextInput
            style={getInputStyle(hasPasswordError || hasGeneralError)}
            placeholder="密码"
            value={state.password}
            onChangeText={(text) =>
              dispatch({ type: "SET_PASSWORD", payload: text })
            }
            secureTextEntry
            autoComplete="password"
          />
          <View
            style={
              hasPasswordError ? styles.errorContainer : styles.errorSpacer
            }
          >
            {hasPasswordError && (
              <Text style={styles.errorText}>{state.error.message}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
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
    padding: 16,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: "#FFB6B6",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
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
