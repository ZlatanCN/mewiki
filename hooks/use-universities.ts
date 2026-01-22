import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { MOCK_UNIVERSITIES } from "@/data/mock";
import type { University } from "@/types/user";

const isDevelopment = process.env.NODE_ENV === "development";

const useUniversities = () => {
  return useQuery({
    queryKey: ["universities"],
    queryFn: async (): Promise<University[]> => {
      if (isDevelopment) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return [...MOCK_UNIVERSITIES] as University[];
      }

      const { data, error } = await supabase
        .from("universities")
        .select("id, name")
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data as University[];
    },
  });
};

export { useUniversities };
