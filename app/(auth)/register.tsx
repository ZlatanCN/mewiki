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
import { useMessage, Logo } from "@/components/ui";
import { AUTH_THEME } from "@/constants/theme";
import { registerSchema, RegisterForm } from "@/lib/validations";
import { useRegister } from "@/hooks/auth";
import { useCampuses, useUniversities } from "@/hooks/location";
import { FormInput } from "@/components/ui/form-input";
import { BottomSheetSelector } from "@/components/ui/bottom-sheet-selector";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Animated, {
  FadeInUp,
  SlideInRight,
  SlideOutLeft,
  SlideInLeft,
  SlideOutRight,
} from "react-native-reanimated";

const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();

  const [currentStep, setCurrentStep] = useState<0 | 1 | 2>(0);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");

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

  const watchUniversityId = watch("universityId");
  const watchCampusId = watch("campusId");

  const { mutate: register, isPending } = useRegister();
  const { data: universities, isLoading: universitiesLoading } =
    useUniversities();
  const { data: campuses, isLoading: campusesLoading } =
    useCampuses(watchUniversityId);

  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const proceedToStep2 = async () => {
    const valid = await trigger(["name", "email"]);
    if (valid) {
      setDirection("forward");
      setCurrentStep(1);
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

    setDirection("forward");
    setCurrentStep(2);
    return true;
  };

  const goBack = () => {
    if (currentStep > 0) {
      setDirection("backward");
      setCurrentStep((prev) => (prev - 1) as 0 | 1 | 2);
    }
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (currentStep > 0) {
          goBack();
          return true;
        }
        return false;
      },
    );

    return () => backHandler.remove();
  }, [currentStep]);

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
            <Logo rounded={"lg"} size={100} />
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
                      currentStep === step ? "#F7A8B8" : colors.inputBorder,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.stepText, { color: colors.subtitle }]}>
            {currentStep + 1} / 3
          </Text>
        </Animated.View>

        <View style={styles.form}>
          <Animated.View
            key={currentStep}
            entering={direction === "forward" ? SlideInRight : SlideInLeft}
            exiting={direction === "forward" ? SlideOutLeft : SlideOutRight}
            style={{ gap: 16 }}
          >
            {currentStep === 0 && (
              <>
                <FormInput
                  control={control as unknown as Control<FieldValues>}
                  name="name"
                  placeholder="请输入昵称"
                  icon="person-outline"
                  enterKeyHint="next"
                  onSubmitEditing={() => emailInputRef.current?.focus()}
                />
                <FormInput
                  control={control as unknown as Control<FieldValues>}
                  name="email"
                  placeholder="请输入邮箱"
                  icon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  enterKeyHint="next"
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

            {currentStep === 1 && (
              <>
                <FormInput
                  control={control as unknown as Control<FieldValues>}
                  name="password"
                  placeholder="请输入密码"
                  icon="lock-closed-outline"
                  secureTextEntry
                  enterKeyHint="next"
                  onSubmitEditing={() =>
                    confirmPasswordInputRef.current?.focus()
                  }
                />
                <FormInput
                  control={control as unknown as Control<FieldValues>}
                  name="confirmPassword"
                  placeholder="请再次输入密码"
                  icon="lock-closed-outline"
                  secureTextEntry
                  enterKeyHint="done"
                  ref={confirmPasswordInputRef}
                  onSubmitEditing={proceedToStep3}
                />
                <View style={styles.buttonGroup}>
                  <Pressable onPress={goBack} style={styles.backButton}>
                    <Ionicons
                      name="arrow-back"
                      size={24}
                      color={colors.subtitle}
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

            {currentStep === 2 && (
              <>
                <BottomSheetSelector
                  items={
                    universities?.map((u) => ({ id: u.id, name: u.name })) || []
                  }
                  selectedId={watchUniversityId}
                  onSelect={(item) => {
                    setValue("universityId", item.id);
                    setValue("campusId", "");
                  }}
                  placeholder="请选择大学"
                  label="大学"
                  icon="school-outline"
                  isLoading={universitiesLoading}
                />
                <BottomSheetSelector
                  items={
                    campuses?.map((c) => ({ id: c.id, name: c.name })) || []
                  }
                  selectedId={watchCampusId}
                  onSelect={(item) => setValue("campusId", item.id)}
                  placeholder={
                    watchUniversityId ? "请选择校区" : "请先选择大学"
                  }
                  label="校区"
                  icon="location-outline"
                  disabled={!watchUniversityId}
                  isLoading={campusesLoading}
                />
                <View style={styles.buttonGroup}>
                  <Pressable onPress={goBack} style={styles.backButton}>
                    <Ionicons
                      name="arrow-back"
                      size={24}
                      color={colors.subtitle}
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
            <Link href="/(auth)/login" asChild>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
    gap: 16,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  stepIndicator: {
    alignItems: "center",
    gap: 12,
    marginBottom: 32,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stepText: {
    fontSize: 14,
    fontWeight: "500",
  },
  form: {
    width: "100%",
  },
  button: {
    alignItems: "center",
    borderRadius: 16,
    borderCurve: "continuous",
    height: 52,
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    marginTop: 10,
    paddingHorizontal: 12,
    gap: 4,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
  },
  switchText: {
    fontSize: 14,
    fontWeight: "700",
  },
});

export default RegisterPage;
