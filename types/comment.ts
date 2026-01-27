import { Database, Tables } from "@/types/database.types";

type Comment = Tables<"comments">;
type CommentLike = Tables<"comment_likes">;
type CommentWithStats =
  Database["public"]["Functions"]["get_comments_with_stats"]["Returns"][0];

export { Comment, CommentLike, CommentWithStats };
