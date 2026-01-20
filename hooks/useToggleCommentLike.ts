import { useMutation, useQueryClient } from "@tanstack/react-query";
import { commentsService } from "@/services/comments";
import { Comment } from "@/types/comment";

const useToggleCommentLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => commentsService.toggleLike(commentId),
    onMutate: async (commentId) => {
      // 取消相关查询
      await queryClient.cancelQueries({ queryKey: ["comments"] });
      await queryClient.cancelQueries({ queryKey: ["replies"] });

      // 保存前一个状态
      const previousComments = queryClient.getQueryData(["comments"]);
      const previousReplies = queryClient.getQueryData(["replies"]);

      // 乐观更新评论
      queryClient.setQueryData(["comments"], (old: Comment[] | undefined) => {
        if (!old) return old;
        return old.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              is_liked: !c.is_liked,
              likes_count: c.is_liked ? c.likes_count - 1 : c.likes_count + 1,
            };
          }
          return c;
        });
      });

      // 乐观更新回复
      queryClient.setQueryData(["replies"], (old: Comment[] | undefined) => {
        if (!old) return old;
        return old.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              is_liked: !c.is_liked,
              likes_count: c.is_liked ? c.likes_count - 1 : c.likes_count + 1,
            };
          }
          return c;
        });
      });

      return { previousComments, previousReplies };
    },
    onError: (_, __, context) => {
      // 回滚状态
      if (context?.previousComments) {
        queryClient.setQueryData(["comments"], context.previousComments);
      }
      if (context?.previousReplies) {
        queryClient.setQueryData(["replies"], context.previousReplies);
      }
    },
    onSettled: async () => {
      // 重新获取数据
      await queryClient.invalidateQueries({ queryKey: ["comments"] });
      await queryClient.invalidateQueries({ queryKey: ["replies"] });
    },
  });
};

export { useToggleCommentLike };
