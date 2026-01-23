import { useMutation, useQueryClient } from "@tanstack/react-query";
import { commentsService } from "@/services/comments";
import { Comment } from "@/types/comment";

type ToggleLikeParams = {
  commentId: string;
  rootCommentId?: string | null;
};

const useCommentLike = (catId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId }: ToggleLikeParams) =>
      commentsService.toggleLike(commentId),
    onMutate: async ({ commentId, rootCommentId }) => {
      await queryClient.cancelQueries({
        queryKey: ["comments", catId],
      });

      if (rootCommentId) {
        await queryClient.cancelQueries({
          queryKey: ["replies", rootCommentId],
        });
      }

      const previousComments = queryClient.getQueryData<Comment[]>([
        "comments",
        catId,
      ]);

      if (previousComments) {
        queryClient.setQueryData(
          ["comments", catId],
          (old: Comment[] | undefined) => {
            if (!old) return old;
            return old.map((c) =>
              c.id === commentId
                ? {
                    ...c,
                    is_liked: !c.is_liked,
                    likes_count: c.is_liked
                      ? c.likes_count - 1
                      : c.likes_count + 1,
                  }
                : c,
            );
          },
        );
      }

      if (rootCommentId) {
        const previousReplies = queryClient.getQueryData<Comment[]>([
          "replies",
          rootCommentId,
        ]);

        if (previousReplies) {
          queryClient.setQueryData(
            ["replies", rootCommentId],
            (old: Comment[] | undefined) => {
              if (!old) return old;
              return old.map((c) =>
                c.id === commentId
                  ? {
                      ...c,
                      is_liked: !c.is_liked,
                      likes_count: c.is_liked
                        ? c.likes_count - 1
                        : c.likes_count + 1,
                    }
                  : c,
              );
            },
          );
        }

        return { previousComments, previousReplies, rootCommentId };
      }

      return { previousComments, rootCommentId };
    },
    onError: (_, __, context) => {
      if (!context) return;
      if (context.previousComments) {
        queryClient.setQueryData(["comments", catId], context.previousComments);
      }
      if (context.rootCommentId && "previousReplies" in context) {
        queryClient.setQueryData(
          ["replies", context.rootCommentId],
          (context as { previousReplies: Comment[] | undefined })
            .previousReplies,
        );
      }
    },
    onSettled: async (_data, _error, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["comments", catId],
      });
      if (variables.rootCommentId) {
        await queryClient.invalidateQueries({
          queryKey: ["replies", variables.rootCommentId],
        });
      }
    },
  });
};

export { useCommentLike };
