import { useMutation } from "@tanstack/react-query";
import { RegisterForm } from "@/lib/validations";
import { supabase } from "@/lib/supabase";

const useRegister = () => {
  return useMutation({
    mutationFn: async (values: RegisterForm) => {
      // 先去业务表查一下这个邮箱在不在
      const { data: existingUser } = await supabase
        .from("users")
        .select("id")
        .eq("email", values.email)
        .maybeSingle();

      if (existingUser) {
        throw new Error("该邮箱已被注册，请直接登录");
      }

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          // 这里的 data 会被存储在 auth.users 的 raw_user_meta_data 字段中
          // 触发器会自动从中读取并同步到 public.users 表
          data: {
            name: values.name,
            university_id: values.universityId,
            campus_id: values.campusId,
          },
        },
      });

      if (error) throw error;

      // 如果没报错，直接返回 data 即可
      // 此时数据库已经异步完成了 public.users 的插入
      return data;
    },
  });
};

export { useRegister };
