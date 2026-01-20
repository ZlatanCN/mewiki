import { z } from "zod";

const loginSchema = z.object({
  email: z.string().min(1, "请填写邮箱").email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请填写密码").min(8, "密码至少需要8位"),
});

const registerSchema = loginSchema
  .extend({
    confirmPassword: z.string().min(1, "请确认密码"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

type LoginInput = z.infer<typeof loginSchema>;
type RegisterInput = z.infer<typeof registerSchema>;

export { loginSchema, registerSchema, LoginInput, RegisterInput };
