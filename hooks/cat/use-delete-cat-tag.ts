import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCatTag } from "@/services/cats";
import { CatTag, CatWithStats } from "@/types/cat";

type DeleteTagVariables = {
  tagId: string;
};

const useDeleteCatTag = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation<boolean, Error, DeleteTagVariables>({
    mutationFn: ({ tagId }) => deleteCatTag(catId, tagId),
    onSuccess: async (_, variables) => {
      // 乐观更新缓存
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
    },
  });
};

export { useDeleteCatTag };
