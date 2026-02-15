import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCatTag } from "@/services/cats";
import { CatTag, CatWithStats } from "@/types/cat";

type DeleteTagVariables = {
  tagId: string;
};

const useDeleteCatTag = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    boolean,
    Error,
    DeleteTagVariables,
    { previousCat: CatWithStats | undefined }
  >({
    mutationFn: ({ tagId }) => deleteCatTag(catId, tagId),
    onMutate: async (variables) => {
      // 1. 取消正在进行的重新获取
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      await queryClient.cancelQueries({
        queryKey: ["cat", catId, "auditLogs"],
      });

      // 2. 保存之前的值用于回滚
      const previousCat = queryClient.getQueryData<CatWithStats>([
        "cat",
        catId,
      ]);

      // 3. 乐观更新UI
      queryClient.setQueryData<CatWithStats>(["cat", catId], (old) => {
        if (!old) return old;

        const currentTags = Array.isArray(old.tags) ? old.tags : [];

        return {
          ...old,
          tags: currentTags.filter(
            (tag) => (tag as CatTag).id !== variables.tagId,
          ),
        };
      });

      // 4. 返回上下文用于onError回滚
      return { previousCat };
    },
    onError: (err, variables, context) => {
      // 回滚到之前的值
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
    },
    onSettled: () => {
      // 重新获取确保同步
      queryClient.invalidateQueries({ queryKey: ["cat", catId] });
      queryClient.invalidateQueries({ queryKey: ["cat", catId, "auditLogs"] });
    },
  });
};

export { useDeleteCatTag };
