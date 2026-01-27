import { supabase } from "@/lib/supabase";
import { LoginForm, RegisterForm } from "@/lib/validations";

const getCurrentUser = async () => {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return null;
  }

  // 获取公共表的用户详情（包含大学和校区）
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select(
      `
        *,
        university:universities(id, name),
        campus:campuses(id, name)
      `,
    )
    .eq("id", session.user.id)
    .single();

  if (userError) {
    // 这里的逻辑处理：如果 Auth 有 Session 但 Public 表还没同步完成
    return null;
  }

  return {
    ...session.user,
    ...userData,
  };
};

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

export { logout, login, getCurrentUser, register };
