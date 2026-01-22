import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catsService } from "@/services/cats";
import { Cat } from "@/types/cat";

const useToggleCatLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (catId: string) => catsService.toggleLike(catId),
    onMutate: async (catId) => {
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      const previousCat = queryClient.getQueryData(["cat", catId]);

      queryClient.setQueryData(["cat", catId], (old: Cat | undefined) => {
        if (!old) return old;
        return {
          ...old,
          is_liked: !old.is_liked,
          likes_count: old.is_liked ? old.likes_count - 1 : old.likes_count + 1,
        };
      });

      return { previousCat };
    },
    onError: (_, catId, context) => {
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
    },
    onSettled: (_, __, ___, catId) => {
      queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
};

export { useToggleCatLike };
