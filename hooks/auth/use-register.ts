import { useMutation } from "@tanstack/react-query";
import { RegisterForm } from "@/lib/validations";
import { supabase } from "@/lib/supabase";

const useRegister = () => {
  return useMutation({
    mutationFn: async (values: RegisterForm) => {
      // 1. 创建 Auth 账号
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
      });

      if (authError) {
        throw authError;
      }

      if (authData.session == null) {
        throw new Error("该邮箱已被注册");
      }

      // 2. 如果账号创建成功（且不需要立即验证邮件就能写入数据，或者根据业务逻辑先写库）
      // 注意：由于 Supabase 的机制，如果开启了邮件验证且 session 为 null
      // 我们仍需要将用户信息插入到你的业务表 'users' 中
      // const { error: dbError } = await supabase.from("users").insert({
      //   id: authData.user.id,
      //   email: values.email,
      //   name: values.name,
      //   university_id: values.universityId,
      //   campus_id: values.campusId,
      // });
      //
      // if (dbError) throw dbError;

      return authData;
    },
  });
};

export { useRegister };
