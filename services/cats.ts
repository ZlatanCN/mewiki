import { supabase } from "@/lib/supabase";

const getCats = async ({
  pageParam = 0,
  campusId,
}: { pageParam?: number; campusId?: string } = {}) => {
  const { data, error } = await supabase.rpc("get_cats_with_stats", {
    p_limit: 20,
    p_offset: pageParam * 20,
    p_campus_id: campusId || undefined,
  });

  if (error) {
    throw error;
  }

  return data;
};

const getCatById = async (id: string) => {
  const { data, error } = await supabase.rpc("get_cat_by_id", {
    p_cat_id: id,
  });

  if (error) {
    throw error;
  }

  return data && data.length > 0 ? data[0] : null;
};

const toggleCatLike = async (catId: string) => {
  const { data, error } = await supabase.rpc("toggle_cat_like", {
    p_cat_id: catId,
  });

  if (error) {
    throw error;
  }

  return data[0];
};

const updateCatLocation = async (catId: string, locationName: string) => {
  const { data, error } = await supabase.rpc("update_cat_location", {
    p_cat_id: catId,
    p_location_name: locationName,
  });

  if (error) {
    throw error;
  }

  return { location_name: data[0].updated_location_name };
};

export { getCats, getCatById, toggleCatLike, updateCatLocation };
