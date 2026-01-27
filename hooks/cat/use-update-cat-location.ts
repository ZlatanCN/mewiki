import {
  InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { updateCatLocation } from "@/services/cats";
import { CatWithStats } from "@/types/cat";

type UseUpdateCatLocationOptions = {
  onSuccess?: (data: { location_name: string | null }) => void;
  onError?: (error: unknown) => void;
  onSettled?: () => void;
};

const useUpdateCatLocation = (
  catId: string,
  options: UseUpdateCatLocationOptions = {},
) => {
  const { onSuccess, onError, onSettled } = options;
  const queryClient = useQueryClient();

  // 局部更新函数
  const updateLocationState = <T extends { location_name: string | null }>(
    item: T,
    newLocation: string,
  ): T => ({
    ...item,
    location_name: newLocation,
  });

  return useMutation({
    mutationFn: (newLocation: string) => updateCatLocation(catId, newLocation),

    onMutate: async (newLocation) => {
      // 1. 取消正在进行的请求
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["cat", catId] }),
        queryClient.cancelQueries({ queryKey: ["cats"] }),
      ]);

      // 2. 快照数据
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);
      const previousCats = queryClient.getQueryData<
        InfiniteData<CatWithStats[]>
      >(["cats"]);

      // 3. 乐观更新详情页
      if (previousCat) {
        queryClient.setQueryData<CatWithStats>(
          ["cat", catId],
          updateLocationState(previousCat, newLocation),
        );
      }

      // 4. 乐观更新无限列表
      if (previousCats) {
        queryClient.setQueryData<InfiniteData<CatWithStats[]>>(
          ["cats"],
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.map((cat) =>
                  cat.id === catId
                    ? updateLocationState(cat, newLocation)
                    : cat,
                ),
              ),
            };
          },
        );
      }

      return { previousCat, previousCats };
    },

    onError: (error, _, context) => {
      // 5. 回滚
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
        onError?.(error);
        return;
      }

      if (data && data.location_name) {
        onSuccess?.(data);

        // ✅ 1. 更新详情页缓存
        queryClient.setQueryData<CatWithStats>(["cat", catId], (old) =>
          old ? { ...old, location_name: data.location_name } : old,
        );

        // ✅ 2. 必须同步更新列表页缓存，否则回到列表页看到的还是旧的/空的
        queryClient.setQueriesData<InfiniteData<CatWithStats[]>>(
          { queryKey: ["cats"] }, // 只要前缀匹配即可
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.map((cat) =>
                  cat.id === catId
                    ? { ...cat, location_name: data.location_name }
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

export { useUpdateCatLocation };
