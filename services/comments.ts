import { supabase } from "@/lib/supabase";

const getComments = async (
  catId: string,
  options?: { limit?: number; offset?: number },
) => {
  const { data, error } = await supabase.rpc("get_comments_with_stats", {
    p_cat_id: catId,
    p_limit: options?.limit ?? 20,
    p_offset: options?.offset ?? 0,
  });

  if (error) {
    throw error;
  }

  return data;
};

const getReplies = async (
  rootCommentId: string,
  options?: { limit?: number; offset?: number },
) => {
  const { data, error } = await supabase.rpc("get_comments_with_stats", {
    p_root_comment_id: rootCommentId,
    p_limit: options?.limit ?? 20,
    p_offset: options?.offset ?? 0,
  });

  if (error) {
    throw error;
  }

  return data ?? [];
};

const addComment = async (
  catId: string,
  content: string,
  parentId?: string,
  rootId?: string,
) => {
  const { data, error } = await supabase.rpc("add_comment", {
    p_cat_id: catId,
    p_content: content,
    p_parent_id: parentId || undefined,
    p_root_id: rootId || undefined,
  });

  if (error) {
    throw error;
  }

  // RPC 返回数组，取单条记录
  return data[0];
};

const toggleCommentLike = async (commentId: string) => {
  const { data, error } = await supabase.rpc("toggle_comment_like", {
    p_comment_id: commentId,
  });

  if (error) {
    throw error;
  }

  // RPC 返回的是数组，取第一项: { is_liked: boolean, likes_count: number }
  return data[0];
};

export { getReplies, toggleCommentLike, addComment, getComments };
