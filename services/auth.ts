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
  const { data: userData, error: userError } = await supabase.rpc(
    "get_current_user_profile",
  );

  if (userError) {
    // 这里的逻辑处理：如果 Auth 有 Session 但 Public 表还没同步完成
    console.error("RPC Error:", userError);
    throw userError;
  }

  if (!userData || userData.length === 0) {
    console.warn(
      "检测到幽灵 Session：Auth 存在但 Public 表无数据。正在强制登出...",
    );
    // 关键动作：发现数据不一致，强制清除本地无效 Token
    await supabase.auth.signOut();
    return null;
  }

  console.log("Current User:", {
    ...session.user,
    ...userData[0],
  });

  return {
    ...session.user,
    ...userData[0],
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
