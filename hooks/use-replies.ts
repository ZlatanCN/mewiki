import { useQuery } from "@tanstack/react-query";
import { commentsService } from "@/services/comments";
import { Comment } from "@/types/comment";

const useReplies = (commentId: string | null) => {
  return useQuery({
    queryKey: ["replies", commentId],
    queryFn: async (): Promise<Comment[]> => {
      if (!commentId) return [];
      return commentsService.getReplies(commentId);
    },
    enabled: !!commentId,
  });
};

export { useReplies };
