import { supabase } from "@/lib/supabase";

const getUniversities = async () => {
  const { data, error } = await supabase
    .from("universities")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  if (error) {
    throw error;
  }

  return data || [];
};

const getCampuses = async (universityId: string) => {
  const { data, error } = await supabase
    .from("campuses")
    .select("id, university_id, name")
    .eq("university_id", universityId)
    .eq("is_active", true)
    .order("name");

  if (error) {
    throw error;
  }

  return data || [];
};

export { getCampuses, getUniversities };
