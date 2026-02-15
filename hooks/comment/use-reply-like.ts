import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCommentLike } from "@/services/comments";
import type { CommentWithStats } from "@/types/comment";

type ToggleLikeParams = {
  commentId: string;
  rootCommentId: string;
};

type ReplyPage = {
  data: CommentWithStats[];
  nextCursor: number | undefined;
};

type InfiniteQueryData = {
  pages: ReplyPage[];
  pageParams: unknown[];
};

const useReplyLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId }: ToggleLikeParams) =>
      toggleCommentLike(commentId),

    onMutate: async ({ commentId, rootCommentId }) => {
      await queryClient.cancelQueries({
        queryKey: ["replies", rootCommentId],
      });

      queryClient.setQueryData<InfiniteQueryData>(
        ["replies", rootCommentId],
        (old) => {
          if (!old?.pages) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((c) => {
                if (c.id !== commentId) return c;
                const isCurrentlyLiked = c.is_liked;
                const currentCount = Number(c.likes_count ?? 0);
                return {
                  ...c,
                  is_liked: !isCurrentlyLiked,
                  likes_count: isCurrentlyLiked
                    ? currentCount - 1
                    : currentCount + 1,
                };
              }),
            })),
          };
        },
      );

      return { commentId, rootCommentId };
    },

    onError: (_err, _variables, context) => {
      if (context?.rootCommentId) {
        queryClient.invalidateQueries({
          queryKey: ["replies", context.rootCommentId],
        });
      }
    },

    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["replies", variables.rootCommentId],
      });
    },
  });
};

export { useReplyLike };
