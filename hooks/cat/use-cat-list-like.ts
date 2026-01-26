import {
  InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { CatWithStats } from "@/types/cat";
import { toggleCatLike } from "@/services/cats";

const useCatListLike = () => {
  const queryClient = useQueryClient();

  // 通用的状态切换函数（处理 likes_count 可能为 null 的情况）
  const toggleState = (item: CatWithStats): CatWithStats => ({
    ...item,
    is_liked: !item.is_liked,
    likes_count: (item.likes_count ?? 0) + (item.is_liked ? -1 : 1),
  });

  return useMutation({
    // 注意：mutationFn 现在接收 catId 作为参数
    mutationFn: (catId: string) => toggleCatLike(catId),

    onMutate: async (catId) => {
      // 1. 停止相关的查询，防止旧数据覆盖乐观更新
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["cats"] }),
        queryClient.cancelQueries({ queryKey: ["cat", catId] }),
      ]);

      // 2. 快照当前缓存数据，用于回滚
      const previousCats = queryClient.getQueryData<
        InfiniteData<CatWithStats[]>
      >(["cats"]);
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);

      // 3. 乐观更新：列表缓存
      if (previousCats) {
        queryClient.setQueryData<InfiniteData<CatWithStats[]>>(
          ["cats"],
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.map((cat) => (cat.id === catId ? toggleState(cat) : cat)),
              ),
            };
          },
        );
      }

      // 4. 乐观更新：详情缓存（如果用户刚好打开了详情页）
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(
          ["cat", catId],
          toggleState(previousCat),
        );
      }

      return { previousCats, previousCat };
    },

    // 5. 错误回滚
    onError: (_, catId, context) => {
      if (context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
    },

    // 6. 结束后同步最新状态
    onSettled: (newStats, error, catId) => {
      if (!error && newStats) {
        // 技巧：直接用 RPC 返回的真实数据同步详情页缓存，不再 invalidate，节省流量
        queryClient.setQueryData<CatWithStats>(["cat", catId], (old) =>
          old ? { ...old, ...newStats } : old,
        );
      }
      // 列表页由于结构复杂，可以根据需求决定是否失效重新加载
      // queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useCatListLike };
