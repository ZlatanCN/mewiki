import { z } from "zod";

const loginSchema = z.object({
  email: z.string().min(1, "请填写邮箱").email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请填写密码").min(8, "密码至少需要8位"),
});

const registerSchema = loginSchema
  .extend({
    name: z.string().min(1, "请填写昵称").max(20, "昵称最多20个字符"),
    confirmPassword: z.string().min(1, "请确认密码"),
    universityId: z.string().min(1, "请选择大学"),
    campusId: z.string().min(1, "请选择校区"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

const commentSchema = z.object({
  content: z.string().min(1, "请输入评论内容").max(500, "评论最多500字"),
  parent_id: z.string().optional(), // 可选，回复哪条评论
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;
type CommentForm = z.infer<typeof commentSchema>;

export {
  loginSchema,
  registerSchema,
  commentSchema,
  LoginForm,
  RegisterForm,
  CommentForm,
};
