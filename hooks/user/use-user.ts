import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/services/user";

const useUser = () => {
  return useQuery({
    queryKey: ["auth-user"],
    queryFn: getCurrentUser,
    staleTime: Infinity, // 用户信息通常不需要频繁自动刷新
    retry: false,
    initialData: undefined,
  });
};

export { useUser };
