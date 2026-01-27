import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addComment } from "@/services/comments";

const useAddComment = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // 1. 调整参数结构，适应 RPC 逻辑
    mutationFn: ({
      content,
      parentId,
      rootId,
    }: {
      content: string;
      parentId?: string;
      rootId?: string;
    }) => addComment(catId, content, parentId, rootId),

    // 2. 乐观更新逻辑 (可选，但推荐)
    onMutate: async (newComment) => {
      // 取消相关的查询，避免乐观更新被覆盖
      await queryClient.cancelQueries({ queryKey: ["comments", catId] });
      if (newComment.rootId) {
        await queryClient.cancelQueries({
          queryKey: ["replies", newComment.rootId],
        });
      }
    },

    onSuccess: async (_, variables) => {
      // 1. 刷新猫咪详情 (总数同步)
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });

      // 2. 核心：无论是否是回复，都刷新顶级评论列表
      // 因为数据库会返回新的 reply_count，让“查看回复”按钮自动出现
      await queryClient.invalidateQueries({ queryKey: ["comments", catId] });

      // 3. 如果是回复，刷新该特定根评论下的回复列表
      if (variables.rootId) {
        await queryClient.invalidateQueries({
          queryKey: ["replies", variables.rootId],
        });
      }
    },
  });
};

export { useAddComment };
