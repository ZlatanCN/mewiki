import { useQuery } from "@tanstack/react-query";
import { getReplies } from "@/services/comments";
import { CommentWithStats } from "@/types/comment";

const useReplies = (rootCommentId: string | null) => {
  return useQuery({
    // 1. 使用 rootCommentId 作为标识，这与你 RPC 的 p_root_comment_id 对应
    queryKey: ["replies", rootCommentId],

    queryFn: async (): Promise<CommentWithStats[]> => {
      if (!rootCommentId) return [];
      return getReplies(rootCommentId);
    },

    // 2. 只有当 rootCommentId 存在时才启动查询
    enabled: !!rootCommentId,

    // 3. 性能优化：回复内容的实时性通常比顶级评论低，可以设置稍长的缓存新鲜度
    staleTime: 1000 * 60 * 5, // 5 分钟内不重复请求网络

    // 4. 如果用户频繁展开/收起回复，保持这个数据在内存中
    gcTime: 1000 * 60 * 15, // 15 分钟垃圾回收
  });
};

export { useReplies };
