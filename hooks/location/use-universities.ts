import { useQuery } from "@tanstack/react-query";
import { getUniversities } from "@/services/location";

const useUniversities = () => {
  return useQuery({
    queryKey: ["universities"],
    queryFn: getUniversities,
    staleTime: 1000 * 60 * 60, // 👈 重要：学校列表几乎不会变，缓存 1 小时
  });
};

export { useUniversities };
