import { supabase } from "@/lib/supabase";
import { Tag } from "@/types/tag";
import { CatWithStats } from "@/types/cat";
import { Enums } from "@/types/database.types";

const getCatAuditLogs = async ({
  catId,
  limit = 20,
  offset = 0,
}: {
  catId: string;
  limit?: number;
  offset?: number;
}) => {
  const { data, error } = await supabase.rpc("get_cat_audit_logs", {
    p_cat_id: catId,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) {
    throw error;
  }

  return data;
};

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

  return (data as { action: "like" | "unlike" }[])[0];
};

const updateCat = async (catId: string, updates: Partial<CatWithStats>) => {
  const { data, error } = await supabase.rpc("update_cat", {
    p_cat_id: catId,
    p_updates: updates,
  });

  if (error) throw error;

  // 返回更新后的第一条记录
  return data[0];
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

const createCat = async (data: {
  name: string;
  breed: Enums<"cat_breed">;
  gender: Enums<"cat_gender">;
  is_neutered: boolean;
  location_name: string;
  description: string;
  campus_id: string;
}) => {
  const { data: result, error } = await supabase.rpc("create_cat", {
    p_name: data.name,
    p_breed: data.breed,
    p_gender: data.gender,
    p_is_neutered: data.is_neutered,
    p_location_name: data.location_name,
    p_description: data.description,
    p_campus_id: data.campus_id,
  });

  if (error) throw error;

  return result[0];
};

export {
  getCatAuditLogs,
  getCats,
  getCatById,
  toggleCatLike,
  updateCat,
  addCatTag,
  deleteCatTag,
  createCat,
};
