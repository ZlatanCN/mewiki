# 评论系统增强设计文档

**版本：** 2.0.0 | **创建日期：** 2026-01-22 | **状态：** 待实现

---

## 一、概述

### 1.1 设计目标

| 目标                 | 说明                                                   |
| -------------------- | ------------------------------------------------------ |
| 回复列表展示 metaRow | 每个回复显示时间、回复按钮、点赞                       |
| 支持楼中楼回复       | 回复可被回复，所有回复平级展示在评论下方               |
| 智能显示"回复@XX"    | 仅当 parent_id 指向"回复"时显示，指向"评论"时不显示    |
| 数据驱动 UI          | 通过 parent_id 推断层级，通过 root_comment_id 获取归属 |

### 1.2 核心原则

- **单一职责** - `parent_id` 管显示逻辑，`root_comment_id` 管归属查询
- **扁平化展示** - 所有回复平级展示，不嵌套
- **可扩展** - 支持无限层级，不改变查询逻辑
- **数据一致性** - 应用层维护 `root_comment_id`，数据库保证约束

---

## 二、数据结构

### 2.1 表结构（需新增字段）

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  root_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,  -- 新增：顶级评论ID
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 2.2 字段说明

| 字段              | 类型         | 说明                       |
| ----------------- | ------------ | -------------------------- |
| `id`              | UUID         | 评论/回复唯一标识          |
| `cat_id`          | UUID         | 关联猫咪                   |
| `user_id`         | UUID         | 评论用户                   |
| `content`         | TEXT         | 评论内容                   |
| `parent_id`       | UUID \| null | 直接回复对象（评论或回复） |
| `root_comment_id` | UUID \| null | 顶级评论ID（所有回复归属） |
| `created_at`      | TIMESTAMPTZ  | 创建时间                   |
| `updated_at`      | TIMESTAMPTZ  | 更新时间                   |

### 2.3 数据关系

```
评论区
├── comment-1 (parent_id = null, root_comment_id = null)
├── comment-2 (parent_id = null, root_comment_id = null)
└── comment-3 (parent_id = null, root_comment_id = null)

comment-1 的回复列表（平级展示）
├── reply-1 (parent_id = "comment-1", root_comment_id = "comment-1")
├── reply-2 (parent_id = "comment-1", root_comment_id = "comment-1")
├── reply-2-1 (parent_id = "reply-2", root_comment_id = "comment-1") → 显示 "回复@用户reply-2"
└── reply-2-2 (parent_id = "reply-2", root_comment_id = "comment-1") → 显示 "回复@用户reply-2"
```

### 2.4 显示逻辑

```
parent_id = null, root_comment_id = null     → 一级评论
parent_id = 评论ID, root_comment_id = 评论ID  → 直接回复评论 → 显示内容
parent_id = 回复ID, root_comment_id = 评论ID  → 回复的回复 → 显示 "回复@XX：内容"
```

---

## 三、类型定义

### 3.1 Comment 类型

```typescript
import { User } from "@/types/user";

type Comment = {
  id: string;
  cat_id: string;
  user_id: string;
  content: string;
  parent_id: string | null;
  root_comment_id: string | null;
  created_at: string;
  updated_at: string;
  user?: User;
  likes_count: number;
  is_liked: boolean;
  // 新增字段
  reply_to_user?: User | null;
  is_reply_to_reply?: boolean;
};

export { Comment };
```

### 3.2 字段说明

| 字段                | 类型             | 说明                                 |
| ------------------- | ---------------- | ------------------------------------ |
| `root_comment_id`   | `string \| null` | 顶级评论ID，所有回复共享此ID         |
| `reply_to_user`     | `User \| null`   | 被回复者，通过 join `parent_id` 获取 |
| `is_reply_to_reply` | `boolean`        | 是否是"回复的回复"（应用层计算）     |

---

## 四、Service 层

### 4.1 通用配置

```typescript
const isDevelopment = process.env.NODE_ENV === "development";
```

### 4.2 Comments Service

#### 4.1.1 `getComments(catId)`

**功能**：获取猫咪的所有一级评论（parent_id = null）

```typescript
async getComments(catId: string) {
  if (isDevelopment) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return MOCK_COMMENTS.filter(
      (c) => c.cat_id === catId && c.parent_id === null,
    );
  }

  const { data, error } = await supabase
    .from("comments")
    .select(`
      *,
      user:user_id(id, name, avatar_url),
      comment_likes(count)
    `)
    .eq("cat_id", catId)
    .is("parent_id", null)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Comment[];
}
```

#### 4.1.2 `getReplies(commentId)`

**功能**：获取某条评论的所有层级回复（通过 root_comment_id）

```typescript
async getReplies(commentId: string) {
  if (isDevelopment) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const mockReplies = MOCK_COMMENTS.filter(
      (c) => c.root_comment_id === commentId,
    );
    return mockReplies.map((reply) => {
      const parent = MOCK_COMMENTS.find((c) => c.id === reply.parent_id);
      return {
        ...reply,
        reply_to_user: parent?.user ?? null,
        is_reply_to_reply: parent?.parent_id !== null,
      };
    });
  }

  // 查询所有 root_comment_id = commentId 的回复
  const { data: replies, error } = await supabase
    .from("comments")
    .select(`
      *,
      user:user_id(id, name, avatar_url),
      comment_likes(count)
    `)
    .eq("root_comment_id", commentId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  // 查询被回复者的信息
  const parentIds = replies?.map((r) => r.parent_id).filter(Boolean) ?? [];
  const { data: parents } = await supabase
    .from("comments")
    .select(`
      id,
      parent_id,
      user:user_id(id, name, avatar_url)
    `)
    .in("id", parentIds);

  const parentMap = new Map(
    parents?.map((p) => [p.id, { ...p, user: p.user?.[0] ?? null }]) ?? [],
  );

  // 计算 reply_to_user 和 is_reply_to_reply
  const repliesWithMeta = (replies ?? []).map((reply) => {
    const parent = parentMap.get(reply.parent_id!);
    return {
      ...reply,
      reply_to_user: parent?.user ?? null,
      is_reply_to_reply: parent?.parent_id !== null,
    };
  });

  return repliesWithMeta as Comment[];
}
```

#### 4.1.3 `addComment(catId, form)`

**功能**：添加评论或回复，需要设置 root_comment_id

```typescript
async addComment(catId: string, form: CommentForm) {
  const now = new Date().toISOString();
  if (isDevelopment) {
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 查找 root_comment_id
    let rootCommentId = null;
    if (form.parent_id) {
      const parent = MOCK_COMMENTS.find((c) => c.id === form.parent_id);
      rootCommentId = parent?.root_comment_id ?? parent?.id ?? null;
    }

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
    };
    MOCK_COMMENTS.push(newComment);
    return newComment;
  }

  // Supabase 实现
  let rootCommentId = null;
  if (form.parent_id) {
    const { data: parent } = await supabase
      .from("comments")
      .select("id, root_comment_id")
      .eq("id", form.parent_id)
      .single();
    rootCommentId = parent?.root_comment_id ?? parent?.id ?? null;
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
}
```

---

## 五、数据流

### 5.1 完整流程

```
评论区
├── comment-1
├── comment-2
└── comment-3

用户A 对 comment-1 发表一级评论
────────────────────────────────────────
addComment(catId, { content: "评论内容", parent_id: null })
→ parent_id = null, root_comment_id = null

getComments(catId) → [comment-1, comment-2, comment-3]

用户B 回复 comment-1
────────────────────────────────────────
onReply(comment-1)
→ replyingTo = "comment-1"
→ 输入框显示 "回复@用户A"

addComment(catId, { content: "回复内容", parent_id: "comment-1" })
→ parent_id = "comment-1", root_comment_id = "comment-1"

getReplies("comment-1") → [reply-1]

用户C 回复 reply-1
────────────────────────────────────────
onReply(reply-1)
→ replyingTo = "reply-1"
→ 输入框显示 "回复@用户B"

addComment(catId, { content: "回复的回复", parent_id: "reply-1" })
→ parent_id = "reply-1", root_comment_id = "comment-1"
→ is_reply_to_reply = true（因为 reply-1.parent_id !== null）

getReplies("comment-1") → [reply-1, reply-2]
reply-2 显示 "回复@用户B：回复的回复"

用户D 回复 reply-2
────────────────────────────────────────
onReply(reply-2)
→ replyingTo = "reply-2"
→ 输入框显示 "回复@用户C"

addComment(catId, { content: "回复reply-2", parent_id: "reply-2" })
→ parent_id = "reply-2", root_comment_id = "comment-1"

getReplies("comment-1") → [reply-1, reply-2, reply-3]
reply-3 显示 "回复@用户C：回复reply-2"
```

### 5.2 展示效果

```
评论 A
用户A · 2分钟前
这只猫猫好可爱！
[时间] [回复] [点赞]
查看回复(3)

  回复列表（平级展示）
  ├── 用户B：我也觉得！
  │   [1分钟前] [回复] [点赞]
  │
  ├── 用户C：回复@用户B：真的吗？
  │   [30秒前] [回复] [点赞]
  │
  └── 用户D：回复@用户C：下次一起去！
      [10秒前] [回复] [点赞]
```

---

## 六、Mock 数据示例

### 6.1 `data/mock.ts`

```typescript
export const MOCK_COMMENTS: Comment[] = [
  // 一级评论
  {
    id: "comment-1",
    cat_id: "cat-1",
    user_id: "user-a",
    user: { id: "user-a", name: "用户A", avatar_url: "https://..." },
    content: "这只猫猫好可爱！",
    parent_id: null,
    root_comment_id: null,
    created_at: "2026-01-22T10:00:00Z",
    updated_at: "2026-01-22T10:00:00Z",
    likes_count: 5,
    is_liked: false,
  },
  {
    id: "comment-2",
    cat_id: "cat-1",
    user_id: "user-b",
    user: { id: "user-b", name: "用户B", avatar_url: "https://..." },
    content: "确实！经常在食堂看到它",
    parent_id: null,
    root_comment_id: null,
    created_at: "2026-01-22T10:30:00Z",
    updated_at: "2026-01-22T10:30:00Z",
    likes_count: 2,
    is_liked: false,
  },
  // 回复 comment-1
  {
    id: "reply-1",
    cat_id: "cat-1",
    user_id: "user-c",
    user: { id: "user-c", name: "用户C", avatar_url: "https://..." },
    content: "我也在食堂见过！",
    parent_id: "comment-1",
    root_comment_id: "comment-1",
    created_at: "2026-01-22T11:00:00Z",
    updated_at: "2026-01-22T11:00:00Z",
    likes_count: 1,
    is_liked: false,
    reply_to_user: { id: "user-a", name: "用户A", avatar_url: "https://..." },
    is_reply_to_reply: false,
  },
  // 回复的回复（reply-1 的回复，归属 comment-1）
  {
    id: "reply-2",
    cat_id: "cat-1",
    user_id: "user-d",
    user: { id: "user-d", name: "用户D", avatar_url: "https://..." },
    content: "真的吗？下次我也去蹲点",
    parent_id: "reply-1",
    root_comment_id: "comment-1",
    created_at: "2026-01-22T11:30:00Z",
    updated_at: "2026-01-22T11:30:00Z",
    likes_count: 0,
    is_liked: false,
    reply_to_user: { id: "user-c", name: "用户C", avatar_url: "https://..." },
    is_reply_to_reply: true,
  },
];
```

---

## 七、修改清单

| 文件                              | 修改内容                                                                  | 优先级 |
| --------------------------------- | ------------------------------------------------------------------------- | ------ |
| `docs/Database Schema.md`         | 添加 `root_comment_id` 字段                                               | P0     |
| `types/comment.ts`                | 添加 `root_comment_id` 字段                                               | P0     |
| `services/comments.ts`            | `addComment` 设置 root_comment_id；`getReplies` 使用 root_comment_id 查询 | P0     |
| `data/mock.ts`                    | 更新 mock 数据结构                                                        | P0     |
| `components/cat/comment-item.tsx` | ReplyItem 组件（已有，无需修改）                                          | -      |
| `app/cat/[id].tsx`                | replyingTarget ref 获取用户名（已有，无需修改）                           | -      |

---

## 八、技术决策

### 8.1 为什么需要 root_comment_id？

**问题**：只靠 parent_id 无法获取多层级回复

- `parent_id = "reply-1"` 的数据不会出现在 `WHERE parent_id = "comment-1"` 的结果中
- 但从 UI 角度，reply-1 的回复应该展示在 comment-1 的回复列表中

**解决方案**：每个回复存储 `root_comment_id = 顶级评论ID`

- 查询时只需 `WHERE root_comment_id = commentId`
- 简单高效，支持无限层级

### 8.2 parent_id 的职责

- 仅用于判断是否显示"回复@XX"
- `is_reply_to_reply = parent?.parent_id !== null`

### 8.3 root_comment_id 的维护

- 由应用层在 `addComment` 时设置
- 数据库不强制约束（可空），保证灵活性

---

## 九、测试用例

### 9.1 数据验证

| 测试场景     | 输入                  | 预期输出                                                    |
| ------------ | --------------------- | ----------------------------------------------------------- |
| 发表一级评论 | `parent_id = null`    | `root_comment_id = null`                                    |
| 回复评论     | `parent_id = 评论.id` | `root_comment_id = 评论.id`，`is_reply_to_reply = false`    |
| 回复的回复   | `parent_id = 回复.id` | `root_comment_id = 顶级评论.id`，`is_reply_to_reply = true` |

### 9.2 UI 验证

| 测试场景     | 预期行为                    |
| ------------ | --------------------------- |
| 回复评论     | 显示内容（不显示"回复@XX"） |
| 回复的回复   | 显示 "回复@XX：内容"        |
| 回复列表     | 所有层级回复平级展示        |
| 点击回复按钮 | 输入框显示 `回复@用户名`    |
