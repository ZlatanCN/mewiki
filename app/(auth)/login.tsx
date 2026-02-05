import { useRef } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
} from "react-native";
// 引入键盘控制器组件
import {
  KeyboardAvoidingView,
  KeyboardAwareScrollView,
} from "react-native-keyboard-controller";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { useMessage } from "@/components/ui/message";
import { LOGIN_THEME } from "@/constants/theme";
import { loginSchema, LoginForm } from "@/lib/validations";
import { useLogin } from "@/hooks/auth";
import { Logo } from "@/components/ui/logo";

const LoginPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const passwordInputRef = useRef<TextInput>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });
  const { mutate: login, isPending } = useLogin();

  const colors = colorScheme === "dark" ? LOGIN_THEME.dark : LOGIN_THEME.light;

  const onSubmit = async (data: LoginForm) => {
    login(data, {
      onSuccess: () => {
        message.success("欢迎回来！");
        router.replace("/");
      },
      onError: (error) => {
        let errorMessage = error.message;
        if (error.message.includes("credential")) {
          errorMessage = "邮箱或密码错误";
        } else if (error.message.includes("Network")) {
          errorMessage = "网络错误，请重试";
        } else if (error.message.includes("Email")) {
          errorMessage = "邮箱尚未验证，请查收验证邮件";
        }
        message.error(errorMessage);
      },
    });
  };

  return (
    // 使用 KeyboardAvoidingView 包裹全局，behavior 建议在 iOS 上设为 padding
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.container, { backgroundColor: colors.container }]}
    >
      {/* KeyboardAwareScrollView 自动处理输入框被遮挡的问题，并支持点击空白处收起键盘 */}
      <KeyboardAwareScrollView
        bottomOffset={62} // 按钮下方的缓冲距离
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 顶部品牌区 */}
        <View style={styles.header}>
          <Logo rounded={"lg"} size={150} />
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            探索校园里的每一只小精灵
          </Text>
        </View>

        {/* 表单区 */}
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: colors.subtitle }]}>
              邮箱地址
            </Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.email
                        ? colors.error
                        : colors.inputBorder,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Ionicons
                    color={colors.subtitle}
                    name="mail-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    autoCapitalize="none"
                    enterKeyHint="next"
                    placeholder="example@edu.com"
                    placeholderTextColor={colors.subtitle + "80"}
                    returnKeyType="next"
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                  />
                </View>
              )}
            />
            {errors.email && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.email.message}
              </Text>
            )}
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: colors.subtitle }]}>
              登录密码
            </Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.password
                        ? colors.error
                        : colors.inputBorder,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Ionicons
                    color={colors.subtitle}
                    name="lock-closed-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    secureTextEntry
                    enterKeyHint="done"
                    placeholder="请输入您的密码"
                    placeholderTextColor={colors.subtitle + "80"}
                    ref={passwordInputRef}
                    returnKeyType="done"
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={handleSubmit(onSubmit)}
                  />
                </View>
              )}
            />
            {errors.password && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.password.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            disabled={isPending}
            style={[
              styles.loginButton,
              {
                backgroundColor: isPending
                  ? colors.buttonDisabled
                  : colors.button,
              },
            ]}
            onPress={handleSubmit(onSubmit)}
          >
            {isPending ? (
              <ActivityIndicator color={colors.card} />
            ) : (
              <Text style={[styles.loginButtonText, { color: colors.card }]}>
                立即登录
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.subtitle }]}>
              还没有账号？
            </Text>
            <TouchableOpacity
              onPress={() => router.replace("/(auth)/register")}
            >
              <Text style={[styles.registerText, { color: colors.switchText }]}>
                {" "}
                开启探索之旅
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 32,
    justifyContent: "center", // 保持内容居中
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  form: {
    width: "100%",
  },
  inputWrapper: {
    marginBottom: 24,
    position: "relative",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  errorText: {
    position: "absolute",
    bottom: -18,
    left: 8,
    fontSize: 12,
    fontWeight: "500",
  },
  loginButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  loginButtonText: {
    fontSize: 17,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
  },
  registerText: {
    fontSize: 14,
    fontWeight: "700",
  },
});

export default LoginPage;
