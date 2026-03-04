import { useState, useRef, useEffect } from "react";
import {
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  View,
  useColorScheme,
  Pressable,
  BackHandler,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { useForm, Control, FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardAwareScrollView,
  KeyboardController,
} from "react-native-keyboard-controller";
import Animated, {
  FadeInUp,
  SlideInRight,
  SlideOutLeft,
  SlideInLeft,
  SlideOutRight,
} from "react-native-reanimated";
import { useMessage, Logo } from "@/components/ui";
import { AUTH_THEME } from "@/constants/theme";
import { registerSchema, RegisterForm } from "@/lib/validations";
import { useRegister } from "@/hooks/auth";
import { useCampuses, useUniversities } from "@/hooks/location";
import { FormInput } from "@/components/ui/form-input";
import { BottomSheetSelector } from "@/components/ui/bottom-sheet-selector";

const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const [state, setState] = useState<{
    currentStep: 0 | 1 | 2;
    direction: "forward" | "backward";
  }>({
    currentStep: 0,
    direction: "forward",
  });
  const emailInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    getValues,
    setError,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      universityId: "",
      campusId: "",
    },
  });
  const { mutate: register, isPending } = useRegister();
  const { data: universities, isLoading: universitiesLoading } =
    useUniversities();
  const { data: campuses, isLoading: campusesLoading } = useCampuses(
    watch("universityId"),
  );

  const watchUniversityId = watch("universityId");
  const watchCampusId = watch("campusId");
  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const proceedToStep2 = async () => {
    const valid = await trigger(["name", "email"]);
    if (valid) {
      await KeyboardController.dismiss();
      setState((prevState) => ({
        ...prevState,
        direction: "forward",
        currentStep: 1,
      }));
    }
  };

  const proceedToStep3 = async () => {
    const valid = await trigger(["password", "confirmPassword"]);
    if (!valid) return false;

    const { password, confirmPassword } = getValues();
    if (password !== confirmPassword) {
      setError("confirmPassword", {
        type: "manual",
        message: "两次输入的密码不一致",
      });
      return false;
    }

    await KeyboardController.dismiss();
    setState((prevState) => ({
      ...prevState,
      direction: "forward",
      currentStep: 2,
    }));
    return true;
  };

  const goBack = async () => {
    if (state.currentStep > 0) {
      await KeyboardController.dismiss();
      setState((prevState) => ({
        ...prevState,
        direction: "backward",
        currentStep: (prevState.currentStep - 1) as 0 | 1 | 2,
      }));
    }
  };

  const onSubmit = async (values: RegisterForm) => {
    register(values, {
      onSuccess: () => {
        message.success("注册成功！");
        setTimeout(() => router.replace("/(auth)/login"), 1500);
      },
      onError: (error: Error) => {
        let errorMessage = error.message;
        if (error.message.includes("Network")) {
          errorMessage = "网络错误，请重试";
        }
        message.error(errorMessage);
      },
    });
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (state.currentStep > 0) {
          goBack();
          return true;
        }
        return false;
      },
    );

    return () => backHandler.remove();
  }, [state.currentStep, goBack]);

  return (
    <View style={[styles.container, { backgroundColor: colors.container }]}>
      <KeyboardAwareScrollView
        bottomOffset={62}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Animated.View entering={FadeInUp.delay(0).springify()}>
            <Logo rounded={"lg"} size={150} />
          </Animated.View>
          <Animated.Text
            entering={FadeInUp.delay(100).springify()}
            style={[styles.subtitle, { color: colors.subtitle }]}
          >
            加入猫咪保护社区
          </Animated.Text>
        </View>

        <Animated.View
          entering={FadeInUp.delay(150).springify()}
          style={styles.stepIndicator}
        >
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[0, 1, 2].map((step) => (
              <View
                key={step}
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      state.currentStep === step
                        ? colors.focusedInputBorder
                        : colors.inputBorder,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.stepText, { color: colors.subtitle }]}>
            {state.currentStep + 1} / 3
          </Text>
        </Animated.View>

        <View style={styles.form}>
          <Animated.View
            entering={
              state.direction === "forward" ? SlideInRight : SlideInLeft
            }
            exiting={
              state.direction === "forward" ? SlideOutLeft : SlideOutRight
            }
            key={state.currentStep}
            style={{ gap: 16 }}
          >
            {state.currentStep === 0 && (
              <>
                <FormInput
                  control={control as unknown as Control<FieldValues>}
                  enterKeyHint="next"
                  icon="person-outline"
                  name="name"
                  placeholder="请输入昵称"
                  onSubmitEditing={() => emailInputRef.current?.focus()}
                />
                <FormInput
                  autoCapitalize="none"
                  control={control as unknown as Control<FieldValues>}
                  enterKeyHint="next"
                  icon="mail-outline"
                  keyboardType="email-address"
                  name="email"
                  placeholder="请输入邮箱"
                  ref={emailInputRef}
                  onSubmitEditing={proceedToStep2}
                />
                <Pressable
                  disabled={isPending}
                  style={({ pressed }) => [
                    styles.button,
                    {
                      backgroundColor: colors.button,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                  onPress={proceedToStep2}
                >
                  <Text style={[styles.buttonText, { color: colors.card }]}>
                    下一步
                  </Text>
                </Pressable>
              </>
            )}

            {state.currentStep === 1 && (
              <>
                <FormInput
                  secureTextEntry
                  control={control as unknown as Control<FieldValues>}
                  enterKeyHint="next"
                  icon="lock-closed-outline"
                  name="password"
                  placeholder="请输入密码"
                  onSubmitEditing={() =>
                    confirmPasswordInputRef.current?.focus()
                  }
                />
                <FormInput
                  secureTextEntry
                  control={control as unknown as Control<FieldValues>}
                  enterKeyHint="done"
                  icon="lock-closed-outline"
                  name="confirmPassword"
                  placeholder="请再次输入密码"
                  ref={confirmPasswordInputRef}
                  onSubmitEditing={proceedToStep3}
                />
                <View style={styles.buttonGroup}>
                  <Pressable style={styles.backButton} onPress={goBack}>
                    <Ionicons
                      color={colors.subtitle}
                      name="arrow-back"
                      size={24}
                    />
                    <Text
                      style={[
                        styles.backButtonText,
                        { color: colors.subtitle },
                      ]}
                    >
                      上一步
                    </Text>
                  </Pressable>
                  <Pressable
                    disabled={isPending}
                    style={({ pressed }) => [
                      styles.button,
                      {
                        backgroundColor: colors.button,
                        opacity: pressed ? 0.8 : 1,
                        flex: 1,
                      },
                    ]}
                    onPress={proceedToStep3}
                  >
                    <Text style={[styles.buttonText, { color: colors.card }]}>
                      下一步
                    </Text>
                  </Pressable>
                </View>
              </>
            )}

            {state.currentStep === 2 && (
              <>
                <BottomSheetSelector
                  icon="school-outline"
                  isLoading={universitiesLoading}
                  items={
                    universities?.map((u) => ({ id: u.id, name: u.name })) || []
                  }
                  label="大学"
                  placeholder="请选择大学"
                  selectedId={watchUniversityId}
                  onSelect={(item) => {
                    setValue("universityId", item.id);
                    setValue("campusId", "");
                  }}
                />
                <BottomSheetSelector
                  disabled={!watchUniversityId}
                  icon="location-outline"
                  isLoading={campusesLoading}
                  items={
                    campuses?.map((c) => ({ id: c.id, name: c.name })) || []
                  }
                  label="校区"
                  placeholder={
                    watchUniversityId ? "请选择校区" : "请先选择大学"
                  }
                  selectedId={watchCampusId}
                  onSelect={(item) => setValue("campusId", item.id)}
                />
                <View style={styles.buttonGroup}>
                  <Pressable style={styles.backButton} onPress={goBack}>
                    <Ionicons
                      color={colors.subtitle}
                      name="arrow-back"
                      size={24}
                    />
                    <Text
                      style={[
                        styles.backButtonText,
                        { color: colors.subtitle },
                      ]}
                    >
                      上一步
                    </Text>
                  </Pressable>
                  <Pressable
                    disabled={isPending}
                    style={({ pressed }) => [
                      styles.button,
                      {
                        backgroundColor: isPending
                          ? colors.buttonDisabled
                          : colors.button,
                        opacity: pressed ? 0.8 : 1,
                        flex: 1,
                      },
                    ]}
                    onPress={handleSubmit(onSubmit)}
                  >
                    {isPending ? (
                      <ActivityIndicator color={colors.card} />
                    ) : (
                      <Text style={[styles.buttonText, { color: colors.card }]}>
                        注册
                      </Text>
                    )}
                  </Pressable>
                </View>
              </>
            )}
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(200).springify()}
            style={styles.footer}
          >
            <Text style={[styles.footerText, { color: colors.subtitle }]}>
              已有账号？
            </Text>
            <Link asChild href="/(auth)/login">
              <Pressable>
                <Text style={[styles.switchText, { color: colors.switchText }]}>
                  {" "}
                  点击登录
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
  backButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    height: 52,
    justifyContent: "center",
    marginTop: 10,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  button: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 16,
    height: 52,
    justifyContent: "center",
    marginTop: 10,
  },
  buttonGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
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
    gap: 16,
    marginBottom: 24,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 40,
    paddingHorizontal: 32,
  },
  stepDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  stepIndicator: {
    alignItems: "center",
    gap: 12,
    marginBottom: 32,
  },
  stepText: {
    fontSize: 14,
    fontWeight: "500",
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  switchText: {
    fontSize: 14,
    fontWeight: "700",
  },
});

export default RegisterPage;
