import { useQuery } from "@tanstack/react-query";
import { CommentWithStats } from "@/types/comment";
import { getComments } from "@/services/comments";

const useComments = (catId: string | null) => {
  return useQuery({
    queryKey: ["comments", catId],
    queryFn: async (): Promise<CommentWithStats[]> => {
      if (!catId) return [];
      return getComments(catId);
    },
    enabled: !!catId,
    // 建议：评论不需要频繁重新获取，除非手动刷新
    staleTime: 1000 * 60 * 2, // 2分钟内认为是“新鲜”的
  });
};

export { useComments };
