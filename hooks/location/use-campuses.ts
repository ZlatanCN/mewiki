import { useQuery } from "@tanstack/react-query";
import { getCampuses } from "@/services/location";

const useCampuses = (universityId: string | null) => {
  return useQuery({
    queryKey: ["campuses", universityId],
    queryFn: async () => {
      if (!universityId) return [];
      return getCampuses(universityId);
    },
    enabled: !!universityId,
    staleTime: 1000 * 60 * 60, // 校区信息同样可以长期缓存
  });
};

export { useCampuses };
