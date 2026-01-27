import { useQuery } from "@tanstack/react-query";
import { getReplies } from "@/services/comments";

const useReplies = (rootCommentId: string | null) => {
  return useQuery({
    queryKey: ["replies", rootCommentId],
    queryFn: async () => {
      if (!rootCommentId) return [];
      return getReplies(rootCommentId);
    },
    enabled: !!rootCommentId,
    staleTime: 0, // 设为 0，让数据失效后立即能重新获取
    // 如果用户频繁展开/收起回复，保持这个数据在内存中
    gcTime: 1000 * 60 * 15, // 15 分钟垃圾回收
  });
};

export { useReplies };
