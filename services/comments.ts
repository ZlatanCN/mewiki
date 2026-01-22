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
      // 使用 root_comment_id 查询，所有楼中楼回复都会归属到顶级评论
      const mockReplies = MOCK_COMMENTS.filter(
        (c) => c.root_comment_id === commentId,
      );
      return mockReplies.map((reply) => {
        const parent = MOCK_COMMENTS.find((c) => c.id === reply.parent_id);
        return {
          ...reply,
          is_reply_to_reply: parent?.parent_id !== null,
        };
      });
    }

    // 使用 root_comment_id 查询
    const { data: replies, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        user:user_id(id, name, avatar_url),
        comment_likes(count)
      `,
      )
      .eq("root_comment_id", commentId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const parentIds = replies?.map((r) => r.parent_id).filter(Boolean) ?? [];
    const { data: parents } = await supabase
      .from("comments")
      .select(
        `
        id,
        parent_id,
        user:user_id(id, name, avatar_url)
      `,
      )
      .in("id", parentIds);

    const parentMap = new Map(
      parents?.map((p) => [p.id, { ...p, user: p.user?.[0] ?? null }]) ?? [],
    );

    const repliesWithMeta = (replies ?? []).map((reply) => {
      const parent = parentMap.get(reply.parent_id!);
      return {
        ...reply,
        reply_to_user: parent?.user ?? null,
        is_reply_to_reply: parent?.parent_id !== null,
      };
    });

    return repliesWithMeta as Comment[];
  },
  async addComment(catId: string, form: CommentForm) {
    const now = new Date().toISOString();

    // 计算 root_comment_id：回复归属到顶级评论
    let rootCommentId: string | null = null;
    let replyToUser: Comment["reply_to_user"] = null;
    let isReplyToReply = false;

    if (form.parent_id) {
      const parent = MOCK_COMMENTS.find((c) => c.id === form.parent_id);
      if (parent) {
        rootCommentId = parent.root_comment_id ?? parent.id;
        replyToUser = parent.user ?? null;
        isReplyToReply = parent.parent_id !== null;
      }
    }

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
        root_comment_id: rootCommentId,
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
        reply_to_user: replyToUser,
        is_reply_to_reply: isReplyToReply,
      };
      MOCK_COMMENTS.push(newComment);
      return newComment;
    }

    const { data, error } = await supabase
      .from("comments")
      .insert({
        cat_id: catId,
        user_id: "current-user",
        content: form.content,
        parent_id: form.parent_id || null,
        root_comment_id: rootCommentId,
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

    const { data: existingLike } = await supabase
      .from("comment_likes")
      .select("id")
      .eq("comment_id", commentId)
      .eq("user_id", "current-user")
      .single();

    if (existingLike) {
      const { error } = await supabase
        .from("comment_likes")
        .delete()
        .eq("id", existingLike.id);

      if (error) throw error;
      return { is_liked: false, likes_count: 0 };
    } else {
      const { error } = await supabase
        .from("comment_likes")
        .insert({ comment_id: commentId, user_id: "current-user" });

      if (error) throw error;
      return { is_liked: true, likes_count: 0 };
    }
  },
};

export { commentsService };
