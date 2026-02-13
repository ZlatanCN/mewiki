import { useInfiniteQuery } from "@tanstack/react-query";
import { getCats } from "@/services/cats";
import { CatWithStats } from "@/types/cat";
import { useUser } from "@/hooks/user";

const useCats = (search?: string) => {
  const { data: user, isLoading: isUserLoading } = useUser();

  const campusId = user?.campus_id;

  return useInfiniteQuery<CatWithStats[]>({
    queryKey: ["cats", { campusId, search }],
    queryFn: ({ pageParam = 0 }) =>
      getCats({
        pageParam: pageParam as number,
        campusId: campusId || undefined,
        search,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // 如果最后一页返回的数据量小于 20，说明没有更多数据了
      if (lastPage.length < 20) {
        return undefined;
      }

      // 否则，下一页的索引就是当前已加载的页面总数
      return allPages.length;
    },
    enabled: !isUserLoading,
  });
};

export { useCats };
