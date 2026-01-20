import { User } from "@/types/user";

type Comment = {
  id: string;
  cat_id: string;
  user_id: string;
  content: string;
  parent_id: string | null; // null 表示一级评论，不为空表示回复
  created_at: string; // TIMESTAMPTZ -> string
  updated_at: string; // TIMESTAMPTZ -> string（DB 有此字段）
  user?: User; // join users 表的数据
  likes_count: number; // 新增
  is_liked: boolean;
};

export { Comment };
