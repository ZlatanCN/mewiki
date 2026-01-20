import { useState, useRef } from "react";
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
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/lib/supabase";
import { useMessage } from "@/components/ui/message";
import { REGISTER_THEME } from "@/constants/theme";
import { registerSchema, RegisterForm } from "@/lib/validations";

const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const [state, setState] = useState({
    isLoading: false,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const colors =
    colorScheme === "dark" ? REGISTER_THEME.dark : REGISTER_THEME.light;

  const onSubmit = async (values: RegisterForm) => {
    setState((prevState) => ({ ...prevState, isLoading: true }));

    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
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
      setState((prevState) => ({ ...prevState, isLoading: false }));
    }
  };

  const getInputStyle = (field: keyof RegisterForm) => ({
    ...styles.input,
    borderColor: errors[field] ? colors.inputBorderError : colors.inputBorder,
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container, { backgroundColor: colors.container }]}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.title }]}>🐱 Mewiki</Text>
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            加入猫咪保护社区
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
                  enterKeyHint="next"
                  placeholder="密码"
                  placeholderTextColor={colors.subtitle}
                  ref={passwordInputRef}
                  returnKeyType="next"
                  style={[
                    getInputStyle("password"),
                    { backgroundColor: colors.input, color: colors.text },
                  ]}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  onSubmitEditing={() =>
                    confirmPasswordInputRef.current?.focus()
                  }
                />
              )}
            />
            {errors.password && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.password.message}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  secureTextEntry
                  autoComplete="password"
                  enterKeyHint="done"
                  placeholder="确认密码"
                  placeholderTextColor={colors.subtitle}
                  ref={confirmPasswordInputRef}
                  returnKeyType="done"
                  style={[
                    getInputStyle("confirmPassword"),
                    { backgroundColor: colors.input, color: colors.text },
                  ]}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
              )}
            />
            {errors.confirmPassword && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.confirmPassword.message}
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
});

export default RegisterPage;
