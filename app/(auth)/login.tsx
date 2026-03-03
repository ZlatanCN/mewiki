import { useRef } from "react";
import {
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
  Pressable,
} from "react-native";
import { Link } from "expo-router";
import { useForm, Control, FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMessage, Logo } from "@/components/ui";
import { AUTH_THEME } from "@/constants/theme";
import { loginSchema, LoginForm } from "@/lib/validations";
import { useLogin } from "@/hooks/auth";
import { FormInput } from "@/components/ui/form-input";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Animated, { FadeInUp } from "react-native-reanimated";

const LoginPage = () => {
  const message = useMessage();
  const colorScheme = useColorScheme();
  const passwordInputRef = useRef<TextInput>(null);
  const { control, handleSubmit } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });
  const { mutate: login, isPending } = useLogin();

  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const onSubmit = async (data: LoginForm) => {
    login(data, {
      onSuccess: () => {
        message.success("欢迎回来！");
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
    <View style={[styles.container, { backgroundColor: colors.container }]}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bottomOffset={62}
      >
        {/* 顶部品牌区 */}
        <View style={styles.header}>
          <Animated.View entering={FadeInUp.delay(0).springify()}>
            <Logo rounded="lg" size={150} />
          </Animated.View>
          <Animated.Text
            entering={FadeInUp.delay(100).springify()}
            style={[styles.title, { color: colors.text }]}
          >
            欢迎回来
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(150).springify()}
            style={[styles.subtitle, { color: colors.subtitle }]}
          >
            探索校园里的每一只小精灵
          </Animated.Text>
        </View>

        {/* 表单区 */}
        <View style={styles.form}>
          <Animated.View entering={FadeInUp.delay(200).springify()}>
            <FormInput
              control={control as unknown as Control<FieldValues>}
              name="email"
              label="邮箱地址"
              icon="mail-outline"
              placeholder="请输入邮箱"
              enterKeyHint="next"
              autoCapitalize="none"
              keyboardType="email-address"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
            />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(250).springify()}>
            <FormInput
              ref={passwordInputRef}
              control={control as unknown as Control<FieldValues>}
              name="password"
              label="登录密码"
              icon="lock-closed-outline"
              placeholder="请输入密码"
              secureTextEntry
              enterKeyHint="done"
              onSubmitEditing={handleSubmit(onSubmit)}
            />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).springify()}>
            <Pressable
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
            </Pressable>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(350).springify()}
            style={styles.footer}
          >
            <Text style={[styles.footerText, { color: colors.subtitle }]}>
              还没有账号？
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text
                  style={[styles.registerText, { color: colors.switchText }]}
                >
                  {" "}
                  开启探索之旅
                </Text>
              </Pressable>
            </Link>
          </Animated.View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
  },
  form: {
    width: "100%",
  },
  header: {
    alignItems: "center",
    margin: 40,
    gap: 16,
  },
  loginButton: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 16,
    height: 52,
    justifyContent: "center",
    marginTop: 10,
  },
  loginButtonText: {
    fontSize: 17,
    fontWeight: "700",
  },
  registerText: {
    fontSize: 14,
    fontWeight: "700",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 40,
    paddingHorizontal: 32,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default LoginPage;
