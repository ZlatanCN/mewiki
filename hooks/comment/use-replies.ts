import { useInfiniteQuery } from "@tanstack/react-query";
import { getReplies } from "@/services/comments";

const REPLIES_PAGE_SIZE = 10;

const useReplies = (rootCommentId: string | null) => {
  return useInfiniteQuery({
    queryKey: ["replies", rootCommentId],
    queryFn: async ({ pageParam = 0 }) => {
      if (!rootCommentId) return { data: [], nextCursor: undefined };
      const data = await getReplies(rootCommentId, {
        limit: REPLIES_PAGE_SIZE,
        offset: pageParam,
      });
      return {
        data,
        nextCursor:
          data.length < REPLIES_PAGE_SIZE
            ? undefined
            : pageParam + REPLIES_PAGE_SIZE,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !!rootCommentId,
    staleTime: 0,
    gcTime: 1000 * 60 * 15,
  });
};

export { useReplies, REPLIES_PAGE_SIZE };
