import { User } from "@/types/user";

type Comment = {
  id: string;
  cat_id: string;
  user_id: string;
  content: string;
  parent_id: string | null;
  root_comment_id: string | null; // 归属顶级评论，用于查询楼中楼
  created_at: string;
  updated_at: string;
  user?: User;
  likes_count: number;
  is_liked: boolean;
  // 新增字段
  reply_to_user?: User | null;
  is_reply_to_reply?: boolean;
};

export { Comment };
