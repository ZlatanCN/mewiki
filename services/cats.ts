import { supabase } from "@/lib/supabase";
import { Tag } from "@/types/tag";

const getCats = async ({
  pageParam = 0,
  campusId,
  search,
}: { pageParam?: number; campusId?: string; search?: string } = {}) => {
  const { data, error } = await supabase.rpc("get_cats_with_stats", {
    p_limit: 20,
    p_offset: pageParam * 20,
    p_campus_id: campusId || undefined,
    p_search: search || undefined,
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

  if (!data || !Array.isArray(data) || data.length === 0) {
    throw new Error("Failed to toggle cat like");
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

const addCatTag = async (catId: string, tagName: string) => {
  const { data, error } = await supabase.rpc("add_cat_tag", {
    p_cat_id: catId,
    p_tag_name: tagName,
  });

  if (error) {
    if (error.message.includes("DUPLICATE_TAG")) {
      throw new Error("该猫咪已拥有此标签");
    }
    throw error;
  }

  const tags = data as unknown as Tag[];

  if (!tags || tags.length === 0) {
    throw new Error("添加标签失败，未返回数据");
  }

  return tags[0]; // 返回单个 Tag 对象给 Hook 层
};

const deleteCatTag = async (catId: string, tagId: string) => {
  const { data, error } = await supabase.rpc("remove_cat_tag", {
    p_cat_id: catId,
    p_tag_id: tagId,
  });

  if (error) {
    if (error.message.includes("TAG_NOT_FOUND")) {
      throw new Error("标签不存在或已被删除");
    }
    throw error;
  }

  return data;
};

export {
  getCats,
  getCatById,
  toggleCatLike,
  updateCatLocation,
  addCatTag,
  deleteCatTag,
};
