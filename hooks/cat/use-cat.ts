import { useQuery } from "@tanstack/react-query";
import { getCatById } from "@/services/cats";

const useCat = (id: string | null) => {
  return useQuery({
    queryKey: ["cat", id],
    queryFn: async () => {
      if (!id) return null;
      return getCatById(id);
    },
    enabled: !!id,
    staleTime: 0,
  });
};

export { useCat };
