import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catsService } from "@/services/cats";
import { Cat } from "@/types/cat";

type UseUpdateCatLocationOptions = {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
  onSettled?: () => void;
};

const useUpdateCatLocation = (
  catId: string,
  options: UseUpdateCatLocationOptions = {},
) => {
  const { onSuccess, onError, onSettled } = options;
  const queryClient = useQueryClient();

  const updateLocation = (cat: Cat, newLocation: string): Cat => ({
    ...cat,
    location_name: newLocation,
  });

  return useMutation({
    mutationFn: (newLocation: string) =>
      catsService.updateCatLocation(catId, newLocation),
    onMutate: async (newLocation) => {
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      const previousCat = queryClient.getQueryData<Cat>(["cat", catId]);

      if (previousCat) {
        queryClient.setQueryData(
          ["cat", catId],
          updateLocation(previousCat, newLocation),
        );
      }

      await queryClient.cancelQueries({ queryKey: ["cats"] });
      const previousCats = queryClient.getQueryData(["cats"]);

      queryClient.setQueryData(["cats"], (old: any) => {
        if (!old?.pages) return old;
        return {
          ...old,
          pages: old.pages.map((page: Cat[]) =>
            page.map((cat) =>
              cat.id === catId ? updateLocation(cat, newLocation) : cat,
            ),
          ),
        };
      });

      return { previousCat, previousCats };
    },
    onError: (error, _, context) => {
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
      if (context?.previousCats) {
        queryClient.setQueryData(["cats"], context.previousCats);
      }
      onError?.(error);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
      onSuccess?.();
      onSettled?.();
    },
  });
};

export { useUpdateCatLocation };
