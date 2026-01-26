import { Tables } from "@/types/database.types";

type Comment = Tables<"comments">;
type CommentLike = Tables<"comment_likes">;

export { Comment, CommentLike };
