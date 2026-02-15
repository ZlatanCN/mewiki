import { useInfiniteQuery } from "@tanstack/react-query";
import { getCatAuditLogs } from "@/services/cats";
import { AuditLog } from "@/types/audit";

const PAGE_SIZE = 20;

const useCatAuditLogs = (catId: string) => {
  return useInfiniteQuery<AuditLog[]>({
    queryKey: ["cat", catId, "auditLogs"],
    queryFn: ({ pageParam = 0 }) =>
      getCatAuditLogs({
        catId,
        limit: PAGE_SIZE,
        offset: (pageParam as number) * PAGE_SIZE,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) {
        return undefined;
      }

      return allPages.length;
    },
    enabled: !!catId,
  });
};

export { useCatAuditLogs };
