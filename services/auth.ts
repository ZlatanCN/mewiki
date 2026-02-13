import { supabase } from "@/lib/supabase";
import { LoginForm, RegisterForm } from "@/lib/validations";

const login = async (data: LoginForm) => {
  const { data: authData, error } =
    await supabase.auth.signInWithPassword(data);

  if (error) {
    throw error;
  }

  return authData.user;
};

const register = async (values: RegisterForm) => {
  // 1. 业务预查：邮箱是否已占用
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("email", values.email)
    .maybeSingle();

  if (existingUser) {
    throw new Error("该邮箱已被注册，请直接登录");
  }

  // 2. 执行注册
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: {
        name: values.name,
        university_id: values.universityId,
        campus_id: values.campusId,
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
};

const logout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
};

export { logout, login, register };
