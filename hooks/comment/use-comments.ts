import { useInfiniteQuery } from "@tanstack/react-query";
import { CommentWithStats } from "@/types/comment";
import { getComments } from "@/services/comments";

const PAGE_SIZE = 10;

const useComments = (catId: string | null) => {
  return useInfiniteQuery<CommentWithStats[]>({
    queryKey: ["comments", catId],
    queryFn: ({ pageParam = 0 }) => {
      if (!catId) return [];
      return getComments(catId, {
        limit: PAGE_SIZE,
        offset: (pageParam as number) * PAGE_SIZE,
      });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // 如果最后一页返回的数据量小于 PAGE_SIZE，说明没有更多数据了
      if (lastPage.length < PAGE_SIZE) {
        return undefined;
      }
      // 否则，下一页的索引就是当前已加载的页面总数
      return allPages.length;
    },
    enabled: !!catId,
    staleTime: 1000 * 60 * 2,
  });
};

export { useComments };
