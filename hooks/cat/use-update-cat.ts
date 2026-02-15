import {
  useMutation,
  useQueryClient,
  InfiniteData,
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
      // 1. 取消正在进行的请求，防止覆盖我们的乐观更新
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["cat", catId] }),
        queryClient.cancelQueries({ queryKey: ["cats"] }),
        queryClient.cancelQueries({ queryKey: ["cat", catId, "auditLogs"] }),
      ]);

      // 2. 备份当前数据
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);
      const previousCats = queryClient.getQueryData<
        InfiniteData<CatWithStats[]>
      >(["cats"]);

      // 3. 乐观更新详情页
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(["cat", catId], {
          ...previousCat,
          ...newUpdates, // 这里只覆盖修改的字段，likes_count 被保留
        });
      }

      // 4. 乐观更新列表页 (如果存在)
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
      // 5. 发生错误时回滚
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      if (context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
      onError?.(error);
    },
    onSettled: async (data, error) => {
      // 6. 最终以服务器为准，重新拉取包含最新 RPC 计算字段的数据
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cat", catId] }),
        queryClient.invalidateQueries({ queryKey: ["cats"] }),
        queryClient.invalidateQueries({
          queryKey: ["cat", catId, "auditLogs"],
        }),
      ]);
      onSettled?.();
    },
    onSuccess: (data) => {
      onSuccess?.(data as Partial<CatWithStats>);
    },
  });
};

export { useUpdateCat };
