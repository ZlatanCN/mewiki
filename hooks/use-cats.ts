import { useInfiniteQuery } from "@tanstack/react-query";
import { catsService } from "@/services/cats";

const useCats = () => {
  return useInfiniteQuery({
    queryKey: ["cats"],
    queryFn: ({ pageParam = 0 }) => catsService.getCats({ pageParam }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 20 ? allPages.length : undefined,
    initialPageParam: 0,
  });
};

export { useCats };
