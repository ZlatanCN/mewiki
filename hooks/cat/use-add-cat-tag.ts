import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addCatTag } from "@/services/cats";
import { CatWithStats } from "@/types/cat";

const useAddTag = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tagName: string) => addCatTag(catId, tagName),
    onSuccess: async (newTag) => {
      // 更新详情页缓存
      queryClient.setQueryData<CatWithStats>(["cat", catId], (old) => {
        if (!old) return old;

        // 类型保护：确保 tags 是数组再展开
        const currentTags = Array.isArray(old.tags) ? old.tags : [];

        return {
          ...old,
          tags: [...currentTags, newTag],
        };
      });
      queryClient.invalidateQueries({ queryKey: ["cat", catId, "auditLogs"] });
    },
  });
};

export { useAddTag };
