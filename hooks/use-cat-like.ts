import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catsService } from "@/services/cats";
import { Cat } from "@/types/cat";

type UseCatLikeOptions = {
  syncWithList?: boolean;
};

const useCatLike = (catId: string, options: UseCatLikeOptions = {}) => {
  const { syncWithList = true } = options;
  const queryClient = useQueryClient();

  const toggleState = (cat: Cat): Cat => ({
    ...cat,
    is_liked: !cat.is_liked,
    likes_count: cat.is_liked ? cat.likes_count - 1 : cat.likes_count + 1,
  });

  return useMutation({
    mutationFn: () => catsService.toggleLike(catId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      const previousCat = queryClient.getQueryData<Cat>(["cat", catId]);

      if (previousCat) {
        queryClient.setQueryData(["cat", catId], toggleState(previousCat));
      }

      if (syncWithList) {
        await queryClient.cancelQueries({ queryKey: ["cats"] });
        const previousCats = queryClient.getQueryData(["cats"]);

        queryClient.setQueryData(["cats"], (old: any) => {
          if (!old?.pages) return old;
          return {
            ...old,
            pages: old.pages.map((page: Cat[]) =>
              page.map((cat) => (cat.id === catId ? toggleState(cat) : cat)),
            ),
          };
        });

        return { previousCat, previousCats };
      }

      return { previousCat };
    },
    onError: (_, __, context) => {
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      if (syncWithList && context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
      if (syncWithList) {
        await queryClient.invalidateQueries({ queryKey: ["cats"] });
      }
    },
  });
};

export { useCatLike };
