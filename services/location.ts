import { supabase } from "@/lib/supabase";

const getUniversities = async () => {
  const { data, error } = await supabase.rpc("get_active_universities");

  if (error) {
    throw error;
  }

  return data || [];
};

const getCampuses = async (universityId: string) => {
  const { data, error } = await supabase.rpc("get_active_campuses", {
    target_university_id: universityId,
  });

  if (error) {
    throw error;
  }

  return data || [];
};

export { getCampuses, getUniversities };
