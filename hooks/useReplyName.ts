import { useQueryClient } from "@tanstack/react-query";
import { Comment } from "@/types/comment";

const useReplyName = (replyingToId: string | null, comments: Comment[]) => {
  const queryClient = useQueryClient();

  if (!replyingToId || !comments) return undefined;

  const topLevelComment = comments.find((c) => c.id === replyingToId);
  if (topLevelComment) return topLevelComment.user?.name;

  for (const comment of comments) {
    const replies = queryClient.getQueryData<Comment[]>([
      "replies",
      comment.id,
    ]);
    const reply = replies?.find((r) => r.id === replyingToId);
    if (reply) return reply.user?.name;
  }

  return undefined;
};

export { useReplyName };
