import {
  InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toggleCatLike } from "@/services/cats";
import { CatWithStats } from "@/types/cat";

type UseCatLikeOptions = {
  syncWithList?: boolean;
};

const useCatLike = (catId: string, options: UseCatLikeOptions = {}) => {
  const { syncWithList = true } = options;
  const queryClient = useQueryClient();

  const toggleState = <
    T extends { is_liked: boolean; likes_count: number | null },
  >(
    item: T,
  ): T => ({
    ...item,
    is_liked: !item.is_liked,
    likes_count: (item.likes_count ?? 0) + (item.is_liked ? -1 : 1),
  });

  return useMutation({
    mutationFn: () => toggleCatLike(catId),
    onMutate: async () => {
      // 1. 取消正在进行的请求，避免覆盖乐观更新
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      if (syncWithList) {
        await queryClient.cancelQueries({ queryKey: ["cats"] });
      }

      // 2. 保存旧状态快照
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);
      const previousCats = queryClient.getQueryData<
        InfiniteData<CatWithStats[]>
      >(["cats"]);

      // 3. 乐观更新：详情页数据
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(
          ["cat", catId],
          toggleState(previousCat),
        );
      }

      // 4. 乐观更新：无限滚动列表数据
      if (syncWithList && previousCats) {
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

      return { previousCat, previousCats };
    },

    // 5. 如果失败，回滚到之前保存的快照
    onError: (_, __, context) => {
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      if (syncWithList && context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
    },

    // 6. 结束后同步最新数据（或者直接用 RPC 返回的结果更新缓存，更省流量）
    onSettled: (newStats) => {
      if (newStats) {
        // 使用 RPC 返回的真实 stats 更新缓存，这样就不需要重新请求后端了（invalidate）
        queryClient.setQueryData<CatWithStats>(["cat", catId], (old) =>
          old ? { ...old, ...newStats } : old,
        );
      }

      // 如果你担心数据不一致，也可以保留这一行：
      // queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
};

export { useCatLike };
