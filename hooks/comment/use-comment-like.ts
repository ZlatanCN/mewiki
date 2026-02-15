import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCommentLike } from "@/services/comments";
import type { CommentWithStats } from "@/types/comment";

type ToggleLikeParams = {
  commentId: string;
};

type InfiniteQueryData = {
  pages: CommentWithStats[][];
  pageParams: unknown[];
};

const useCommentLike = (catId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId }: ToggleLikeParams) =>
      toggleCommentLike(commentId),

    onMutate: async ({ commentId }) => {
      await queryClient.cancelQueries({ queryKey: ["comments", catId] });

      // Optimistic update for infinite query (comments)
      queryClient.setQueryData<InfiniteQueryData>(
        ["comments", catId],
        (old) => {
          if (!old?.pages) return old;
          return {
            ...old,
            pages: old.pages.map((page) =>
              page.map((c) => {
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
            ),
          };
        },
      );

      return { commentId };
    },

    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", catId] });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", catId] });
    },
  });
};

export { useCommentLike };
