import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCampusesByUniversityId } from "@/data/mock";
import type { Campus } from "@/types/user";

const isDevelopment = process.env.NODE_ENV === "development";

const useCampuses = (universityId: string | null) => {
  return useQuery({
    queryKey: ["campuses", universityId],
    queryFn: async (): Promise<Campus[]> => {
      if (!universityId) return [];

      if (isDevelopment) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        return [...getCampusesByUniversityId(universityId)] as Campus[];
      }

      const { data, error } = await supabase
        .from("campuses")
        .select("id, university_id, name")
        .eq("university_id", universityId)
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data as Campus[];
    },
    enabled: !!universityId,
  });
};

export { useCampuses };
