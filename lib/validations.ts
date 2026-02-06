import { z } from "zod";
import { BREEDS, GENDERS } from "@/constants/cat-attributes";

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
    error: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

const createCommentSchema = z.object({
  content: z.string().min(1, "请输入评论内容").max(500, "评论最多500字"),
  parent_id: z.string().optional(), // 可选，回复哪条评论
});

const createTagSchema = z.object({
  name: z
    .string()
    .min(1, "标签名不能为空")
    .max(10, "标签名最多10个字符")
    .trim() // 自动去除前后空格
    .refine((val) => val !== "+ 添加标签", {
      error: "无效的标签名",
    }),
});

const uploadImageSchema = z.object({
  image: z.object(
    {
      uri: z.string(),
      type: z.string(),
      size: z.number(),
      width: z.number(),
      height: z.number(),
    },
    { error: "请上传照片" },
  ),
});

const createCatSchema = z.object({
  name: z.string().min(1, "请填写猫咪名字").max(50, "名字最多50个字符"),
  breed: z.enum(
    BREEDS.map((breed) => breed.value),
    { error: "请选择猫咪品种" },
  ),
  gender: z.enum(
    GENDERS.map((gender) => gender.value),
    { error: "请选择性别" },
  ),
  is_neutered: z.boolean(),
  location_name: z
    .string()
    .min(1, "请填写位置信息")
    .max(100, "位置名称最多100字符"),
  description: z.string().min(1, "请填写描述").max(500, "描述最多500字"),
  campus_id: z.string().min(1, "请选择校区"),
  photo: uploadImageSchema.shape.image,
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;
type CreateCommentForm = z.infer<typeof createCommentSchema>;
type CreateTagForm = z.infer<typeof createTagSchema>;
type UploadImageForm = z.infer<typeof uploadImageSchema>;
type CreateCatForm = z.infer<typeof createCatSchema>;

export {
  loginSchema,
  registerSchema,
  createCommentSchema,
  createTagSchema,
  UploadImageForm,
  createCatSchema,
  LoginForm,
  RegisterForm,
  CreateCommentForm,
  CreateTagForm,
  uploadImageSchema,
  CreateCatForm,
};
