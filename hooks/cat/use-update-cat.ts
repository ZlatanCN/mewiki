import {
  InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { CatWithStats } from "@/types/cat";
import { updateCat } from "@/services/cats";

type UseUpdateCatOptions = {
  onSuccess?: (data: Partial<CatWithStats>) => void;
  onError?: (error: unknown) => void;
  onSettled?: () => void;
};

const useUpdateCat = (catId: string, options: UseUpdateCatOptions = {}) => {
  const { onSuccess, onError, onSettled } = options;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: Partial<CatWithStats>) => updateCat(catId, updates),
    onMutate: async (newUpdates) => {
      // 1. 取消相关的正在进行的请求，避免被旧数据覆盖
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["cat", catId] }),
        queryClient.cancelQueries({ queryKey: ["cats"] }),
      ]);

      // 2. 备份当前快照，用于出错回滚
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);
      const previousCats = queryClient.getQueryData<
        InfiniteData<CatWithStats[]>
      >(["cats"]);

      // 3. 乐观更新详情页 (Detail)
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(["cat", catId], {
          ...previousCat,
          ...newUpdates,
        });
      }

      // 4. 乐观更新瀑布流列表 (Infinite List)
      if (previousCats) {
        queryClient.setQueryData<InfiniteData<CatWithStats[]>>(
          ["cats"],
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.map((cat) =>
                  cat.id === catId ? { ...cat, ...newUpdates } : cat,
                ),
              ),
            };
          },
        );
      }

      return { previousCat, previousCats };
    },
    onError: (error, _, context) => {
      // 5. 出错回滚到快照
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      if (context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
      onError?.(error);
    },
    onSettled: async (data, error) => {
      if (error) {
        // 出错时，除了回滚快照，还可以通过强制 invalidate 保证数据最终一致性
        await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
        onError?.(error);
        return;
      }

      // 6. 成功后，用服务器返回的真实数据同步所有缓存
      if (data) {
        onSuccess?.(data as CatWithStats);

        // 更新详情页缓存
        queryClient.setQueryData<CatWithStats>(["cat", catId], (old) =>
          old ? { ...old, ...(data as CatWithStats) } : old,
        );

        // 同步更新无限列表缓存
        queryClient.setQueriesData<InfiniteData<CatWithStats[]>>(
          { queryKey: ["cats"] },
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.map((cat) =>
                  cat.id === catId
                    ? { ...cat, ...(data as CatWithStats) }
                    : cat,
                ),
              ),
            };
          },
        );
      }
      onSettled?.();
    },
  });
};

export { useUpdateCat };
