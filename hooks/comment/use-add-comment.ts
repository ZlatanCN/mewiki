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

    onSuccess: async (data, variables) => {
      // 3. 如果是顶级评论，直接刷新该猫咪的评论列表
      if (!variables.rootId) {
        await queryClient.invalidateQueries({ queryKey: ["comments", catId] });
      } else {
        // 4. 如果是回复，刷新该特定根评论下的回复列表
        await queryClient.invalidateQueries({
          queryKey: ["replies", variables.rootId],
        });
      }

      // 5. 同时使猫咪详情失效，因为评论数可能变了
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
};

export { useAddComment };
