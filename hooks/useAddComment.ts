import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CommentForm } from "@/lib/validations";
import { commentsService } from "@/services/comments";

const useAddComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ catId, form }: { catId: string; form: CommentForm }) =>
      commentsService.addComment(catId, form),
    onSuccess: async (_, { catId }) => {
      await queryClient.invalidateQueries({ queryKey: ["comments", catId] });
      await queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] === "replies",
      });
    },
  });
};

export { useAddComment };
