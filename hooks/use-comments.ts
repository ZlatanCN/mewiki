import { useQuery } from "@tanstack/react-query";
import { commentsService } from "@/services/comments";
import { Comment } from "@/types/comment";

const useComments = (catId: string | null) => {
  return useQuery({
    queryKey: ["comments", catId],
    queryFn: async (): Promise<Comment[]> => {
      if (!catId) return [];
      return commentsService.getComments(catId);
    },
    enabled: !!catId,
  });
};

export { useComments };
