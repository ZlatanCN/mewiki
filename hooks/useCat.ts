import { useQuery } from "@tanstack/react-query";
import { Cat } from "@/types/cat";
import { catsService } from "@/services/cats";

const useCat = (id: string | null) => {
  return useQuery({
    queryKey: ["cat", id],
    queryFn: async (): Promise<Cat | null> => {
      if (!id) return null;
      return catsService.getCatById(id);
    },
    enabled: !!id,
  });
};

export { useCat };
