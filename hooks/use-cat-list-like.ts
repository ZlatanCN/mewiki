import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catsService } from "@/services/cats";
import { Cat } from "@/types/cat";

const useCatListLike = () => {
  const queryClient = useQueryClient();

  const toggleState = (cat: Cat): Cat => ({
    ...cat,
    is_liked: !cat.is_liked,
    likes_count: cat.is_liked ? cat.likes_count - 1 : cat.likes_count + 1,
  });

  return useMutation({
    mutationFn: (catId: string) => catsService.toggleLike(catId),
    onMutate: async (catId) => {
      await queryClient.cancelQueries({ queryKey: ["cats"] });
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });

      const previousCats = queryClient.getQueryData(["cats"]);
      const previousCat = queryClient.getQueryData<Cat>(["cat", catId]);

      queryClient.setQueryData(["cats"], (old: any) => {
        if (!old?.pages) return old;
        return {
          ...old,
          pages: old.pages.map((page: Cat[]) =>
            page.map((cat) => (cat.id === catId ? toggleState(cat) : cat)),
          ),
        };
      });

      if (previousCat) {
        queryClient.setQueryData(["cat", catId], toggleState(previousCat));
      }

      return { previousCats, previousCat };
    },
    onError: (_, catId, context) => {
      if (context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
    },
    onSettled: async (_, __, ___, catId) => {
      // await queryClient.invalidateQueries({ queryKey: ["cats"] });
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
};

export { useCatListLike };
