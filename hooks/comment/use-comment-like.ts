import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCommentLike } from "@/services/comments";
import { CommentWithStats } from "@/types/comment";

type ToggleLikeParams = {
  commentId: string;
  rootCommentId?: string | null;
};

const useCommentLike = (catId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId }: ToggleLikeParams) =>
      toggleCommentLike(commentId),

    onMutate: async ({ commentId, rootCommentId }) => {
      const keys = [["comments", catId]];
      if (rootCommentId) keys.push(["replies", rootCommentId]);

      await Promise.all(
        keys.map((key) => queryClient.cancelQueries({ queryKey: key })),
      );

      // 3. 统一使用 CommentWithStats 类型
      const previousComments = queryClient.getQueryData<CommentWithStats[]>([
        "comments",
        catId,
      ]);
      const previousReplies = rootCommentId
        ? queryClient.getQueryData<CommentWithStats[]>([
            "replies",
            rootCommentId,
          ])
        : undefined;

      // 4. 类型兼容性处理
      const updateList = (list: CommentWithStats[] | undefined) =>
        list?.map((c) => {
          if (c.id !== commentId) {
            return c;
          }

          // 这里的 logic 处理了 is_liked 可能是 boolean | null | undefined 的情况
          const isCurrentlyLiked = c.is_liked;
          const currentCount = Number(c.likes_count ?? 0);

          return {
            ...c,
            is_liked: !isCurrentlyLiked,
            likes_count: isCurrentlyLiked ? currentCount - 1 : currentCount + 1,
          };
        });

      if (previousComments) {
        queryClient.setQueryData(
          ["comments", catId],
          updateList(previousComments),
        );
      }
      if (rootCommentId && previousReplies) {
        queryClient.setQueryData(
          ["replies", rootCommentId],
          updateList(previousReplies),
        );
      }

      return { previousComments, previousReplies, rootCommentId };
    },

    onError: (err, variables, context) => {
      if (context?.previousComments) {
        queryClient.setQueryData(["comments", catId], context.previousComments);
      }
      if (context?.rootCommentId && context.previousReplies) {
        queryClient.setQueryData(
          ["replies", context.rootCommentId],
          context.previousReplies,
        );
      }
    },

    onSettled: async (data, error, variables) => {
      if (!error && data) {
        // 同样使用 CommentWithStats 确保类型安全
        const updateWithFinalData = (list: CommentWithStats[] | undefined) =>
          list?.map((c) =>
            c.id === variables.commentId
              ? { ...c, is_liked: data.is_liked, likes_count: data.likes_count }
              : c,
          );

        queryClient.setQueryData(["comments", catId], updateWithFinalData);
        if (variables.rootCommentId) {
          queryClient.setQueryData(
            ["replies", variables.rootCommentId],
            updateWithFinalData,
          );
        }
      }
    },
  });
};

export { useCommentLike };
