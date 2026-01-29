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
  ScrollView,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { useMessage } from "@/components/ui/message";
import { REGISTER_THEME } from "@/constants/theme";
import { registerSchema, RegisterForm } from "@/lib/validations";
import { useRegister } from "@/hooks/auth";
import { useCampuses, useUniversities } from "@/hooks/location";

const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage();
  const colorScheme = useColorScheme();
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const [state, setState] = useState({
    openUniversity: false,
    openCampus: false,
  });
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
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
  const { mutate: register, isPending } = useRegister();
  const { data: universities } = useUniversities();
  const { data: campuses } = useCampuses(watchUniversityId);

  const colors =
    colorScheme === "dark" ? REGISTER_THEME.dark : REGISTER_THEME.light;

  const onUniversityChange = (value: string) => {
    setValue("universityId", value);
    setValue("campusId", "");
  };

  const onSubmit = async (values: RegisterForm) => {
    register(values, {
      onSuccess: () => {
        message.success("注册成功！");
        setTimeout(() => router.replace("/(auth)/login"), 1500);
      },
      onError: (error: any) => {
        let errorMessage = error.message;
        if (error.message.includes("Network"))
          errorMessage = "网络错误，请重试";
        message.error(errorMessage);
      },
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      {/* 注册表单项多，建议嵌套 ScrollView 以适配小屏幕 */}
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: colors.container },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[styles.logoPlaceholder, { backgroundColor: colors.button }]}
          >
            <Ionicons color={colors.card} name="paw" size={32} />
          </View>
          <Text style={[styles.title, { color: colors.title }]}>
            Me<Text style={{ color: colors.button }}>wiki</Text>
          </Text>
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            加入猫咪保护社区
          </Text>
        </View>

        <View style={styles.form}>
          {/* 昵称 */}
          <View style={styles.inputWrapper}>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.name
                        ? colors.error
                        : colors.inputBorder,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Ionicons
                    color={colors.subtitle}
                    name="person-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    autoCapitalize="none"
                    enterKeyHint="next"
                    placeholder="昵称"
                    placeholderTextColor={colors.subtitle + "80"}
                    returnKeyType="next"
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() => emailInputRef.current?.focus()}
                  />
                </View>
              )}
            />
            {errors.name && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.name.message}
              </Text>
            )}
          </View>

          {/* 邮箱 */}
          <View style={styles.inputWrapper}>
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
                    placeholder="邮箱"
                    placeholderTextColor={colors.subtitle + "80"}
                    ref={emailInputRef}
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

          {/* 密码 */}
          <View style={styles.inputWrapper}>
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
                    enterKeyHint="next"
                    placeholder="密码"
                    placeholderTextColor={colors.subtitle + "80"}
                    ref={passwordInputRef}
                    returnKeyType="next"
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() =>
                      confirmPasswordInputRef.current?.focus()
                    }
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

          {/* 确认密码 */}
          <View style={styles.inputWrapper}>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.confirmPassword
                        ? colors.error
                        : colors.inputBorder,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Ionicons
                    color={colors.subtitle}
                    name="checkmark-circle-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    secureTextEntry
                    enterKeyHint="next"
                    placeholder="确认密码"
                    placeholderTextColor={colors.subtitle + "80"}
                    ref={confirmPasswordInputRef}
                    returnKeyType="next"
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                  />
                </View>
              )}
            />
            {errors.confirmPassword && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.confirmPassword.message}
              </Text>
            )}
          </View>

          {/* 大学选择 */}
          <View style={[styles.inputWrapper]}>
            <Controller
              control={control}
              name="universityId"
              render={({ field: { onChange, value } }) => (
                <DropDownPicker
                  dropDownContainerStyle={{
                    backgroundColor: colors.input,
                    borderColor: colors.inputBorder,
                  }}
                  items={
                    universities?.map((u: any) => ({
                      label: u.name,
                      value: u.id,
                    })) ?? []
                  }
                  listMode="SCROLLVIEW"
                  open={state.openUniversity}
                  placeholder="选择大学"
                  placeholderStyle={{ color: colors.subtitle + "80" }}
                  setOpen={(open) =>
                    setState((prev) => ({
                      ...prev,
                      openUniversity: open as any,
                    }))
                  }
                  setValue={(callback) => {
                    const val = callback(value);
                    onChange(val);
                    onUniversityChange(val);
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.universityId
                        ? colors.error
                        : colors.inputBorder,
                    },
                  ]}
                  textStyle={{ color: colors.text }}
                  value={value}
                  zIndex={1000}
                />
              )}
            />
            {errors.universityId && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.universityId.message}
              </Text>
            )}
          </View>

          {/* 校区选择 */}
          <View style={[styles.inputWrapper]}>
            <Controller
              control={control}
              name="campusId"
              render={({ field: { onChange, value } }) => (
                <DropDownPicker
                  disabled={!watchUniversityId}
                  dropDownContainerStyle={{
                    backgroundColor: colors.input,
                    borderColor: colors.inputBorder,
                  }}
                  items={
                    campuses?.map((c: any) => ({
                      label: c.name,
                      value: c.id,
                    })) ?? []
                  }
                  listMode="SCROLLVIEW"
                  open={state.openCampus}
                  placeholder={watchUniversityId ? "选择校区" : "请先选择大学"}
                  placeholderStyle={{ color: colors.subtitle + "80" }}
                  setOpen={(open) =>
                    setState((prev) => ({ ...prev, openCampus: open as any }))
                  }
                  setValue={(callback) => onChange(callback(value))}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: colors.input,
                      borderColor: errors.campusId
                        ? colors.error
                        : colors.inputBorder,
                      opacity: watchUniversityId ? 1 : 0.6,
                    },
                  ]}
                  textStyle={{
                    color: watchUniversityId ? colors.text : colors.subtitle,
                  }}
                  value={value}
                  zIndex={999}
                />
              )}
            />
            {errors.campusId && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.campusId.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            disabled={isPending}
            style={[
              styles.registerButton,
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
              <Text style={[styles.registerButtonText, { color: colors.card }]}>
                提交注册
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.subtitle }]}>
              已有账号？
            </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={[styles.switchText, { color: colors.switchText }]}>
                {" "}
                点击登录
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 32,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
    fontWeight: "500",
  },
  form: {
    width: "100%",
  },
  inputWrapper: {
    marginBottom: 20,
    position: "relative",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
  },
  dropdown: {
    borderRadius: 16,
    height: 52,
    borderWidth: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  errorText: {
    position: "absolute",
    bottom: -18,
    left: 8,
    fontSize: 11,
    fontWeight: "500",
  },
  registerButton: {
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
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
