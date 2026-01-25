import { useState, useRef } from "react";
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
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/lib/supabase";
import { useMessage } from "@/components/ui/message";
import { LOGIN_THEME } from "@/constants/theme";
import { loginSchema, LoginForm } from "@/lib/validations";
import { useAuth } from "@/contexts/auth-context";

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const { setIsAuthenticated } = useAuth();
  const passwordInputRef = useRef<TextInput>(null);
  const [state, setState] = useState({
    isLoading: false,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const colors = colorScheme === "dark" ? LOGIN_THEME.dark : LOGIN_THEME.light;

  const onSubmit = async (data: LoginForm) => {
    setState((prevState) => ({ ...prevState, isLoading: true }));

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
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
        setIsAuthenticated(true);
        router.replace("/");
      }
    } catch {
      message.error("网络错误，请重试");
    } finally {
      setState((prevState) => ({ ...prevState, isLoading: false }));
    }
  };

  const getInputStyle = (field: keyof LoginForm) => ({
    ...styles.input,
    borderColor: errors[field] ? colors.inputBorderError : colors.inputBorder,
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container, { backgroundColor: colors.container }]}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.title }]}>🐱 Mewiki</Text>
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            欢迎回来
          </Text>

          <View style={styles.inputContainer}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  enterKeyHint="next"
                  inputMode="email"
                  placeholder="邮箱地址"
                  placeholderTextColor={colors.subtitle}
                  returnKeyType="next"
                  style={[
                    getInputStyle("email"),
                    { backgroundColor: colors.input, color: colors.text },
                  ]}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                />
              )}
            />
            {errors.email && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.email.message}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  secureTextEntry
                  autoComplete="password"
                  enterKeyHint="done"
                  placeholder="密码"
                  placeholderTextColor={colors.subtitle}
                  ref={passwordInputRef}
                  returnKeyType="done"
                  style={[
                    getInputStyle("password"),
                    { backgroundColor: colors.input, color: colors.text },
                  ]}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
              )}
            />
            {errors.password && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.password.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={state.isLoading}
            style={[
              styles.button,
              { backgroundColor: colors.button },
              state.isLoading && { backgroundColor: colors.buttonDisabled },
            ]}
            onPress={handleSubmit(onSubmit)}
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
});

export default LoginPage;
