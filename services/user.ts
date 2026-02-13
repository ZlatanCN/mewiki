import { supabase } from "@/lib/supabase";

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

  return {
    ...session.user,
    ...userData[0],
  };
};

const updateUserAvatar = async (avatarUrl: string) => {
  const { data, error } = await supabase.rpc("update_user", {
    p_updates: { avatar_url: avatarUrl },
  });

  if (error) {
    throw new Error("更新头像失败：" + error.message);
  }

  return data?.[0];
};

const updateUserName = async (name: string) => {
  const { data, error } = await supabase.rpc("update_user", {
    p_updates: { name },
  });

  if (error) {
    throw new Error("更新昵称失败：" + error.message);
  }

  return data?.[0];
};

export { updateUserAvatar, updateUserName, getCurrentUser };
