import { supabase } from "@/lib/supabase";
import { MOCK_COMMENTS } from "@/data/mock";
import { CommentForm } from "@/lib/validations";
import { Comment } from "@/types/comment";

const isDevelopment = process.env.NODE_ENV === "development";

const commentsService = {
  async getComments(catId: string) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return MOCK_COMMENTS.filter(
        (c) => c.cat_id === catId && c.parent_id === null,
      );
    }

    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        user:user_id(id, name, avatar_url),
        comment_likes(count)
      `,
      )
      .eq("cat_id", catId)
      .is("parent_id", null)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Comment[];
  },
  async getReplies(commentId: string) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return MOCK_COMMENTS.filter((c) => c.parent_id === commentId);
    }

    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        user:user_id(id, name, avatar_url),
        comment_likes(count)
      `,
      )
      .eq("parent_id", commentId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data as Comment[];
  },
  async addComment(catId: string, form: CommentForm) {
    const now = new Date().toISOString();
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const newComment: Comment = {
        is_liked: false,
        likes_count: 0,
        id: `comment-${Date.now()}`,
        cat_id: catId,
        user_id: "current-user",
        content: form.content,
        parent_id: form.parent_id || null,
        created_at: now,
        updated_at: now,
        user: {
          id: "current-user",
          name: "当前用户",
          university_id: "",
          campus_id: "",
          email: "",
          avatar_url: "",
          is_admin: false,
          is_active: false,
          created_at: "",
          updated_at: "",
        },
      };
      MOCK_COMMENTS.push(newComment);
      return newComment;
    }

    const { data, error } = await supabase
      .from("comments")
      .insert({
        cat_id: catId,
        user_id: "current-user", // 实际从 auth 获取
        content: form.content,
        parent_id: form.parent_id || null,
      })
      .select("*, user:user_id(id, name, avatar_url)")
      .single();

    if (error) throw error;
    return data as Comment;
  },
  async toggleLike(commentId: string) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const comment = MOCK_COMMENTS.find((c) => c.id === commentId);
      if (comment) {
        comment.is_liked = !comment.is_liked;
        comment.likes_count += comment.is_liked ? 1 : -1;
        return { is_liked: comment.is_liked, likes_count: comment.likes_count };
      }
      throw new Error("Comment not found");
    }

    // 检查是否已点赞
    const { data: existingLike } = await supabase
      .from("comment_likes")
      .select("id")
      .eq("comment_id", commentId)
      .eq("user_id", "current-user")
      .single();

    if (existingLike) {
      // 取消点赞
      const { error } = await supabase
        .from("comment_likes")
        .delete()
        .eq("id", existingLike.id);

      if (error) throw error;
      return { is_liked: false, likes_count: 0 }; // 实际需要聚合查询
    } else {
      // 添加点赞
      const { error } = await supabase
        .from("comment_likes")
        .insert({ comment_id: commentId, user_id: "current-user" });

      if (error) throw error;
      return { is_liked: true, likes_count: 0 }; // 实际需要聚合查询
    }
  },
};

export { commentsService };
