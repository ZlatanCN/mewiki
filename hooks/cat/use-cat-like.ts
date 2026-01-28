import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCatLike } from "@/services/cats";
import { CatWithStats } from "@/types/cat";

const useCatLike = (catId: string) => {
  const queryClient = useQueryClient();

  // 统一的状态转换逻辑
  const toggleState = <
    T extends { is_liked: boolean; likes_count: number | null },
  >(
    item: T,
  ): T => ({
    ...item,
    is_liked: !item.is_liked,
    likes_count: Math.max(
      0,
      (item.likes_count ?? 0) + (item.is_liked ? -1 : 1),
    ),
  });

  return useMutation({
    mutationFn: () => toggleCatLike(catId),

    onMutate: async () => {
      // 1. 取消所有相关查询，防止覆盖乐观更新
      await queryClient.cancelQueries({ queryKey: ["cats"] });
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });

      // 2. 获取快照用于回滚
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);
      const allListQueries = queryClient.getQueriesData({ queryKey: ["cats"] });

      // 3. 乐观更新：详情页
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(
          ["cat", catId],
          toggleState(previousCat),
        );
      }

      // 4. 乐观更新：所有匹配的列表（处理分页和筛选）
      allListQueries.forEach(([queryKey, oldData]: [any, any]) => {
        if (oldData?.pages) {
          queryClient.setQueryData(queryKey, (old: any) => ({
            ...old,
            pages: old.pages.map((page: any) => {
              // 兼容 [cat1, cat2] 数组结构或 { data: [cat1, cat2] } 结构
              const isArrayPage = Array.isArray(page);
              const items = isArrayPage ? page : page.data;

              const updatedItems = items.map((cat: CatWithStats) =>
                cat.id === catId ? toggleState(cat) : cat,
              );

              return isArrayPage
                ? updatedItems
                : { ...page, data: updatedItems };
            }),
          }));
        }
      });

      return { previousCat, allListQueries };
    },
    onError: (_, __, context) => {
      // 5. 错误回滚
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      context?.allListQueries?.forEach(([queryKey, previousData]) => {
        queryClient.setQueryData(queryKey, previousData);
      });
    },
    onSettled: (newStats) => {
      // 6. 用 RPC 返回的真实数据同步（确保 count 绝对准确）
      if (newStats && typeof newStats === "object") {
        // 同步详情
        queryClient.setQueryData<CatWithStats>(["cat", catId], (old) =>
          old ? { ...old, ...(newStats as Partial<CatWithStats>) } : old,
        );

        // 同步列表（可选：如果你希望列表也绝对同步，可以再次遍历 allListQueries）
        // 但通常乐观更新已经足够，除非后端有其他复杂的计分逻辑
      }
    },
  });
};

export { useCatLike };
