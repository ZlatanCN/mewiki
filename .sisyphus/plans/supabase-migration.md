# Mewiki Supabase 数据库迁移计划

## 📋 项目概述

将 Mewiki 应用从 Mock 数据完全迁移到 Supabase 数据库，实现完整的数据持久化和用户认证系统。

**项目状态**: Expo React Native 应用，Supabase Auth 已配置，需要完整数据库结构
**用户水平**: Supabase 新手，需要详细步骤指导
**迁移范围**: 阶段一（用户系统）+ 阶段二（核心业务功能）一次性完成

---

## 🎯 迁移目标

### 核心功能

- ✅ 用户注册/登录（基于 Supabase Auth）
- ✅ 用户资料管理（扩展 users 表）
- ✅ 猫咪信息管理（CRUD 操作）
- ✅ 评论系统（支持楼中楼）
- ✅ 点赞功能（猫咪 + 评论）
- ✅ 标签系统
- ✅ 大学/校区地理层级

### 技术要求

- 零破坏性：前端组件无需修改
- 类型安全：TypeScript 类型与数据库 schema 对齐
- 性能优化：合理的索引和查询策略
- 安全策略：完整的 RLS（Row Level Security）策略

---

## 🐱 猫咪表增强方案（新需求）

用户请求添加猫咪性别、绝育状态和完整的地理位置关联，基于Linus的"好品味"原则和行业最佳实践。

### 新增字段定义

1. **gender**: 猫咪性别（male/female/unknown）
2. **is_neutered**: 绝育状态（BOOLEAN）
3. **university_id**: 所属大学（外键关联）
4. **campus_id**: 所属校区（外键关联，升级现有设计）

### 行业最佳实践

**来自Librarian Agent的研究结果：**

- 使用ENUM类型确保性别字段类型安全
- BOOLEAN是绝育状态的行业标准
- 部分索引优化查询性能
- 零停机迁移策略

### 数据库设计增强

**基于最佳实践的SQL方案：**

```sql
-- Step 1: 创建性别ENUM类型（行业最佳实践）
CREATE TYPE cat_gender AS ENUM ('male', 'female', 'unknown');

-- Step 2: 为cats表添加新字段（零停机方案）
ALTER TABLE cats
ADD COLUMN gender cat_gender NULL,
ADD COLUMN is_neutered BOOLEAN DEFAULT FALSE NULL,
ADD COLUMN university_id UUID REFERENCES universities(id) ON DELETE SET NULL;

-- Step 3: 创建性能优化索引
CREATE INDEX CONCURRENTLY idx_cats_gender ON cats(gender);
CREATE INDEX CONCURRENTLY idx_cats_is_neutered ON cats(is_neutered);
CREATE INDEX CONCURRENTLY idx_cats_university_id ON cats(university_id);

-- Step 4: 回填现有数据
UPDATE cats SET
  gender = 'unknown',
  is_neutered = FALSE
WHERE gender IS NULL OR is_neutered IS NULL;

-- Step 5: 添加约束
ALTER TABLE cats
ALTER COLUMN gender SET NOT NULL,
ALTER COLUMN is_neutered SET NOT NULL,
ADD CONSTRAINT valid_gender CHECK (gender IN ('male', 'female', 'unknown'));
```

---

## 🔒 第1章：认证安全实现模式（最高优先级）

### 1.1 认证辅助工具模块

**创建文件：`lib/auth-helpers.ts`**

```typescript
import { supabase } from "@/lib/supabase";

/**
 * 获取当前认证用户的ID
 * @returns 当前用户ID，如果未认证则返回null
 * @throws 当用户未认证且需要认证时抛出错误
 */
export const getCurrentUserId = async (
  required = false,
): Promise<string | null> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user?.id) {
    if (required) {
      throw new Error("用户未认证，请先登录");
    }
    return null;
  }

  return session.user.id;
};

/**
 * 获取当前用户完整信息
 * @returns 当前用户对象，包含认证信息和扩展资料
 */
export const getCurrentUser = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user?.id) {
    return null;
  }

  // 获取完整的用户信息，包括大学和校区
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select(
      `
      *,
      universities(name),
      campuses(name)
    `,
    )
    .eq("id", session.user.id)
    .single();

  if (userError) {
    console.error("获取用户扩展信息失败:", userError);
    return session.user; // 返回基础认证信息
  }

  return {
    ...session.user,
    ...userData,
  };
};

/**
 * 检查用户是否已认证
 * @returns 是否已认证
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return !!session?.user?.id;
};
```

### 1.2 安全的用户ID获取模式

**在所有服务层中使用以下模式：**

```typescript
// ✅ 正确的模式：使用getCurrentUserId
export const commentsService = {
  async addComment(catId: string, form: CommentForm) {
    const userId = await getCurrentUserId(true); // required=true，未认证会抛出错误

    const { data, error } = await supabase
      .from("comments")
      .insert({
        cat_id: catId,
        user_id: userId, // 使用真实的用户ID
        content: form.content,
        parent_id: form.parent_id || null,
        root_comment_id: null, // 将在触发器中处理
      })
      .select("*, user:user_id(id, name, avatar_url)")
      .single();

    if (error) throw error;
    return data;
  },

  async toggleLike(commentId: string) {
    const userId = await getCurrentUserId(true);

    // 先检查是否已点赞
    const { data: existingLike } = await supabase
      .from("comment_likes")
      .select("id")
      .eq("comment_id", commentId)
      .eq("user_id", userId)
      .single();

    if (existingLike) {
      // 取消点赞
      const { error } = await supabase
        .from("comment_likes")
        .delete()
        .eq("id", existingLike.id);

      if (error) throw error;
      return { is_liked: false, likes_count: 0 };
    } else {
      // 添加点赞
      const { error } = await supabase
        .from("comment_likes")
        .insert({ comment_id: commentId, user_id: userId });

      if (error) throw error;
      return { is_liked: true, likes_count: 1 };
    }
  },
};
```

**❌ 错误的模式（必须避免）：**

```typescript
// 危险！硬编码用户ID
user_id: "current-user"; // 这会导致安全漏洞
```

### 1.3 认证错误处理机制

**创建文件：`lib/auth-errors.ts`**

```typescript
/**
 * 认证相关错误处理
 */
export class AuthError extends Error {
  constructor(
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * 处理Supabase认证错误
 */
export const handleAuthError = (error: any): AuthError => {
  if (error?.message?.includes("JWT")) {
    return new AuthError("登录已过期，请重新登录", "TOKEN_EXPIRED");
  }

  if (error?.message?.includes("permission")) {
    return new AuthError("没有权限执行此操作", "PERMISSION_DENIED");
  }

  if (error?.message?.includes("rows")) {
    return new AuthError("未找到相关数据", "NOT_FOUND");
  }

  return new AuthError(error?.message || "操作失败", "UNKNOWN");
};

/**
 * 认证状态检查Hook
 */
export const useAuthCheck = () => {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await isAuthenticated();
      setIsAuthenticated(authenticated);
      setIsChecking(false);
    };

    checkAuth();
  }, []);

  return { isChecking, isAuthenticated };
};
```

---

## 🌐 第2章：环境配置和验证

### 2.1 环境变量完整清单

**创建文件：`.env.example`**

```bash
# Supabase 配置
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# 可选：如果使用服务端操作
EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# 应用配置
NODE_ENV=development
EXPO_PUBLIC_APP_NAME=Mewiki
EXPO_PUBLIC_APP_VERSION=1.0.0
```

**在Expo项目中创建：`app.config.js`**

```javascript
export default {
  expo: {
    name: process.env.EXPO_PUBLIC_APP_NAME || "Mewiki",
    version: process.env.EXPO_PUBLIC_APP_VERSION || "1.0.0",
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    },
  },
};
```

### 2.2 配置验证脚本

**创建文件：`lib/env-check.ts`**

```typescript
/**
 * 环境变量验证
 */
export const validateEnvironment = (): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (!process.env.EXPO_PUBLIC_SUPABASE_URL) {
    errors.push("EXPO_PUBLIC_SUPABASE_URL 未设置");
  }

  if (!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
    errors.push("EXPO_PUBLIC_SUPABASE_ANON_KEY 未设置");
  }

  if (
    process.env.EXPO_PUBLIC_SUPABASE_URL &&
    !process.env.EXPO_PUBLIC_SUPABASE_URL.startsWith("https://")
  ) {
    errors.push("EXPO_PUBLIC_SUPABASE_URL 必须是 HTTPS URL");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Supabase 连接测试
 */
export const testSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { supabase } = await import("@/lib/supabase");

    // 测试基本连接
    const { data, error } = await supabase
      .from("universities")
      .select("count")
      .limit(1);

    return !error;
  } catch (err) {
    console.error("Supabase 连接测试失败:", err);
    return false;
  }
};

/**
 * 应用启动时的环境检查
 */
export const runEnvironmentChecks = async (): Promise<void> => {
  // 检查环境变量
  const envCheck = validateEnvironment();
  if (!envCheck.isValid) {
    console.error("环境变量配置错误:");
    envCheck.errors.forEach((error) => console.error(`- ${error}`));
    throw new Error("环境变量配置错误，请检查 .env 文件");
  }

  // 检查数据库连接
  const connectionOk = await testSupabaseConnection();
  if (!connectionOk) {
    throw new Error("无法连接到 Supabase 数据库，请检查网络和配置");
  }

  console.log("✅ 环境检查通过，可以正常使用 Supabase");
};
```

### 2.3 启动时环境验证

**在 `app/_layout.tsx` 或 `app/index.tsx` 开头添加：**

```typescript
import { runEnvironmentChecks } from "@/lib/env-check";

// 在应用启动时检查环境
useEffect(() => {
  runEnvironmentChecks().catch((error) => {
    console.error("应用初始化失败:", error);
    // 在实际应用中可以显示错误页面
  });
}, []);
```

### 增强后的猫咪表结构

**完整的CREATE TABLE语句（包含新字段）：**

```sql
-- cats（猫咪增强表）
CREATE TABLE cats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('campus', 'reserved', 'graduated', 'deceased')),
  gender cat_gender NOT NULL DEFAULT 'unknown',                    -- 新增：性别
  is_neutered BOOLEAN NOT NULL DEFAULT FALSE,                         -- 新增：绝育状态
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,  -- 新增：大学关联
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,            -- 新增：校区关联
  location_name TEXT,                                                    -- 保留：具体位置描述
  description TEXT,
  last_active_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### TypeScript类型更新

**增强的types/cat.ts：**

```typescript
type CatStatus = "campus" | "reserved" | "graduated" | "deceased"; // 现在映射到 cat_status ENUM
type CatGender = "male" | "female" | "unknown"; // 新增：性别类型

type Author = {
  id: string;
  name: string;
  avatar_url?: string;
};

type University = {
  // 新增：大学类型
  id: string;
  name: string;
};

type Campus = {
  // 新增：校区类型
  id: string;
  name: string;
  university_id: string;
};

type CatImage = {
  id: string;
  url: string;
  thumbnail_url: string;
  width?: number;
  height?: number;
};

type Tag = {
  id: string;
  name: string;
  color: string;
};

type Cat = {
  id: string;
  name: string;
  description?: string;
  status: CatStatus;
  gender: CatGender; // 新增
  is_neutered: boolean; // 新增
  location_name: string;
  university_id?: string; // 新增
  campus_id?: string; // 新增
  university?: University; // 新增关联
  campus?: Campus; // 新增关联
  cover_images: CatImage[];
  tags: Tag[];
  likes_count: number;
  is_liked: boolean;
  last_active_at: string;
  created_by: Author;
  created_at: string;
  updated_at: string;
};

type CatsPages = {
  pages: Cat[][];
  pageParams: number[];
};

export {
  Cat,
  CatImage,
  CatStatus,
  CatGender,
  Tag,
  Author,
  University,
  Campus,
  CatsPages,
};
```

### Mock数据同步

**更新的data/mock.ts示例：**

```typescript
const MOCK_CATS: Cat[] = [
  {
    id: "1",
    name: "大二",
    description: "性格温顺，喜欢晒太阳，经常在食堂门口睡懒觉",
    status: "campus",
    gender: "male", // 新增
    is_neutered: true, // 新增
    location_name: "南区食堂门口",
    university_id: "uni-1", // 新增
    campus_id: "camp-1", // 新增
    university: {
      // 新增关联
      id: "uni-1",
      name: "清华大学",
    },
    campus: {
      // 新增关联
      id: "camp-1",
      name: "主校区",
      university_id: "uni-1",
    },
    cover_images: [
      {
        id: "img1",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200",
        width: 400,
        height: 400,
      },
    ],
    tags: [
      { id: "t1", name: "亲人", color: "#22C55E" },
      { id: "t2", name: "橘猫", color: "#F59E0B" },
    ],
    likes_count: 128,
    is_liked: false,
    last_active_at: "2026-01-18T10:30:00Z",
    created_by: {
      id: "u1",
      name: "猫猫爱好者",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
    },
    created_at: "2025-09-01T00:00:00Z",
    updated_at: "2026-01-18T10:30:00Z",
  },
  // ... 其他猫咪数据添加相同字段
];
```

---

## 📊 数据库设计

### 增强后的核心表结构

#### 1. 用户系统表

```sql
-- universities (大学表)
-- campuses (校区表)
-- users (用户扩展表)
```

#### 2. 核心业务表（增强版）

```sql
-- cats (猫咪增强表 - 包含性别、绝育状态、地理位置关联)
-- cat_images (猫咪图片表)
-- tags (标签表)
-- cat_tags (猫咪标签关联表)
```

#### 3. 互动功能表

```sql
-- comments (评论表)
-- comment_likes (评论点赞表)
-- cat_likes (猫咪点赞表)
```

#### 4. 存储函数

```sql
-- get_cats_with_stats (获取猫咪列表及统计)
-- toggle_cat_like (切换猫咪点赞)
-- toggle_comment_like (切换评论点赞)
```

---

## 🚀 迁移步骤

### Phase 1: Supabase 数据库设置

#### 1.1 创建表结构

- [ ] 执行基础表创建脚本
- [ ] 添加索引优化查询性能
- [ ] 设置外键约束保证数据完整性

#### 1.2 配置安全策略

- [ ] 启用 RLS（行级安全）
- [ ] 为每个表配置访问策略
- [ ] 设置用户权限边界

#### 1.3 初始化基础数据

- [ ] 插入大学数据
- [ ] 插入校区数据
- [ ] 创建系统标签

### Phase 2: 存储函数和触发器

#### 2.1 创建存储函数

- [ ] `get_cats_with_stats` 函数
- [ ] `toggle_cat_like` 函数
- [ ] `toggle_comment_like` 函数

#### 2.2 创建触发器（可选）

- [ ] 自动更新 `updated_at` 字段
- [ ] 点赞计数器优化

### Phase 3: 代码层修改

#### 3.1 修复用户注册流程

- [ ] 修复 `use-register.ts` 用户注册逻辑（邮件验证处理）
- [ ] 完善用户资料插入逻辑
- [ ] 处理邮件验证状态

#### 3.2 更新用户数据获取

- [ ] 修改 `use-user.ts` 获取完整用户信息
- [ ] 包含 university 和 campus 关联数据
- [ ] 优化缓存策略

#### 3.3 验证服务层兼容性

- [ ] 确认 `services/cats.ts` 查询兼容性
- [ ] 确认 `services/comments.ts` 查询兼容性
- [ ] 测试所有 API 调用

### Phase 4: 测试和验证

#### 4.1 功能测试

- [ ] 用户注册/登录流程
- [ ] 猫咪列表/详情页面
- [ ] 评论和点赞功能
- [ ] 数据持久化验证

#### 4.2 性能测试

- [ ] 查询响应时间
- [ ] 分页加载效果
- [ ] 并发访问测试

---

## 🔧 关键代码修复详情

### 修复1：用户注册邮件验证逻辑

**文件：`hooks/auth/use-register.ts`**

**当前问题：**

```typescript
// ❌ 第769-771行：错误的邮件验证处理
if (authData.session == null) {
  throw new Error("该邮箱已被注册");
}
```

**修复方案：**

```typescript
// ✅ 正确处理：使用authData.user.id而非session
if (!authData.user?.id) {
  throw new Error("注册失败，请重试");
}

// 无论是否需要邮件验证，都创建用户记录
const { error: dbError } = await supabase.from("users").insert({
  id: authData.user.id, // 关键：使用user.id而不是session
  email: values.email,
  name: values.name,
  university_id: values.universityId,
  campus_id: values.campusId,
});
```

### 修复2：服务层硬编码用户ID

**文件：`services/comments.ts`**

**危险代码：**

```typescript
// ❌ 多处硬编码，存在安全漏洞
user_id: "current-user",  // 第144, 171, 185行
```

**安全修复：**

```typescript
import { getCurrentUserId } from "@/lib/auth-helpers";

// ✅ 使用真实认证用户ID
const userId = await getCurrentUserId(true); // 必须认证

// 在所有数据库操作中使用
await supabase.from("comments").insert({
  cat_id: catId,
  user_id: userId, // 使用真实用户ID
  content: form.content,
});
```

### 修复3：认证辅助工具创建

**新建文件：`lib/auth-helpers.ts`**

```typescript
import { supabase } from "@/lib/supabase";

/**
 * 获取当前认证用户ID - 统一的用户认证方式
 */
export const getCurrentUserId = async (
  required = false,
): Promise<string | null> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user?.id) {
    if (required) {
      throw new Error("用户未认证，请先登录");
    }
    return null;
  }

  return session.user.id;
};

/**
 * 获取当前用户完整信息
 */
export const getCurrentUser = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user?.id) {
    return null;
  }

  const { data: userData, error } = await supabase
    .from("users")
    .select("*, universities(name), campuses(name)")
    .eq("id", session.user.id)
    .single();

  return error ? session.user : { ...session.user, ...userData };
};
```

### 修复4：环境变量验证

**新建文件：`lib/env-check.ts`**

```typescript
/**
 * 环境变量验证 - 防止配置错误导致运行时失败
 */
export const validateEnvironment = (): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (!process.env.EXPO_PUBLIC_SUPABASE_URL) {
    errors.push("EXPO_PUBLIC_SUPABASE_URL 未设置");
  }

  if (!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
    errors.push("EXPO_PUBLIC_SUPABASE_ANON_KEY 未设置");
  }

  return { isValid: errors.length === 0, errors };
};

/**
 * 应用启动时必须执行的环境检查
 */
export const runEnvironmentChecks = async (): Promise<void> => {
  const envCheck = validateEnvironment();
  if (!envCheck.isValid) {
    console.error("❌ 环境变量配置错误:");
    envCheck.errors.forEach((error) => console.error(`- ${error}`));
    throw new Error("请检查环境变量配置后重启应用");
  }
  console.log("✅ 环境检查通过");
};
```

### 修复5：useUser hook优化

**文件：`hooks/auth/use-user.ts`**

```typescript
import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/auth-helpers";

const useUser = () => {
  return useQuery({
    queryKey: ["auth-user"],
    queryFn: getCurrentUser, // 使用统一的用户获取函数
    staleTime: 1000 * 60 * 5, // 5分钟缓存
    retry: (failureCount, error) => {
      // 认证错误不重试，避免无限循环
      if (
        error?.message?.includes("JWT") ||
        error?.message?.includes("session")
      ) {
        return false;
      }
      return failureCount < 2;
    },
  });
};

export { useUser };
```

---

## 📁 文件修改清单

### 需要修改的文件

#### 1. 用户认证相关

```
hooks/auth/use-register.ts     # 修复邮件验证逻辑，使用authData.user.id
lib/auth-helpers.ts            # 新增：认证辅助工具模块
lib/env-check.ts              # 新增：环境变量验证
lib/auth-errors.ts            # 新增：统一错误处理
services/comments.ts           # 修复：替换硬编码"current-user"
services/cats.ts             # 修复：添加认证上下文 + 猫咪表增强支持
hooks/auth/use-user.ts         # 获取完整用户信息
types/cat.ts                # 新增：CatGender类型 + 大学/校区关联类型
data/mock.ts                 # 新增：猫咪性别、绝育状态、地理位置数据
lib/validations.ts           # 新增：猫咪表单验证（gender, is_neutered等）
```

#### 2. 服务层（验证兼容性）

```
services/cats.ts               # 确认查询语句兼容性
services/comments.ts           # 确认查询语句兼容性
```

#### 3. 类型定义（如需要）

```
types/user.ts                  # 确保与数据库 schema 对齐
types/cat.ts                   # 确保与数据库 schema 对齐
types/comment.ts               # 确保与数据库 schema 对齐
```

### 无需修改的文件

```
所有前端组件文件                # 零破坏性原则
所有 hooks 文件（除上述）       # 接口保持不变
所有路由和导航文件              # 功能不受影响
```

---

## 🔧 Supabase Dashboard 操作指南

### 1. 访问数据库编辑器

1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择你的项目
3. 左侧菜单 → `Database` → `SQL Editor`

### 2. 执行 SQL 脚本

1. 复制完整 SQL 脚本（见下文）
2. 粘贴到 SQL Editor
3. 点击 `Run` 执行
4. 检查执行结果和错误信息

### 3. 验证表创建

1. 左侧菜单 → `Database` → `Table Editor`
2. 确认所有表已创建
3. 检查表结构和关系

### 4. 配置 RLS 策略

1. `Table Editor` → 选择表 → `RLS policies`
2. 确认所有策略已启用
3. 测试不同用户角色的访问权限

---

## 📝 完整 SQL 脚本

### 1. 基础表结构

```sql
-- =============================================
-- 1. 用户系统表
-- =============================================

-- 创建基础ENUM类型
CREATE TYPE cat_gender AS ENUM ('male', 'female', 'unknown');
CREATE TYPE cat_status AS ENUM ('campus', 'reserved', 'graduated', 'deceased');

-- universities (大学表)
CREATE TABLE universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- campuses (校区表)
CREATE TABLE campuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(university_id, name)
);

-- users (用户扩展表)
CREATE TABLE users (
    id UUID PRIMARY KEY, -- 与 Supabase Auth users.id 一致
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar_url TEXT,
    university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
    campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. 核心业务表
-- =============================================

-- tags (标签表)
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#6B7280',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- cats (猫咪增强表 - 包含性别、绝育状态、地理位置关联)
CREATE TABLE cats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status cat_status NOT NULL DEFAULT 'campus',
  gender cat_gender NOT NULL DEFAULT 'unknown',                    -- 使用ENUM类型
  is_neutered BOOLEAN NOT NULL DEFAULT FALSE,                         -- 新增：绝育状态
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,  -- 新增：大学关联
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,            -- 新增：校区关联
  location_name TEXT,                                                    -- 保留：具体位置描述
  likes_count INTEGER DEFAULT 0,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cat_images (猫咪图片表)
CREATE TABLE cat_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- cat_tags (猫咪标签关联表)
CREATE TABLE cat_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(cat_id, tag_id)
);

-- =============================================
-- 3. 互动功能表
-- =============================================

-- comments (评论表)
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    root_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- comment_likes (评论点赞表)
CREATE TABLE comment_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(comment_id, user_id)
);

-- cat_likes (猫咪点赞表)
CREATE TABLE cat_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(cat_id, user_id)
);
```

### 2. 索引优化

```sql
-- =============================================
-- 索引优化
-- =============================================

-- 用户系统索引
CREATE INDEX idx_users_university_id ON users(university_id);
CREATE INDEX idx_users_campus_id ON users(campus_id);
CREATE INDEX idx_users_email ON users(email);

-- 校园索引
CREATE INDEX idx_campuses_university_id ON campuses(university_id);

-- 猫咪相关索引（增强版）
CREATE INDEX idx_cats_status ON cats(status);
CREATE INDEX idx_cats_created_by ON cats(created_by);
CREATE INDEX idx_cats_last_active_at ON cats(last_active_at DESC);
CREATE INDEX idx_cats_location_name ON cats(location_name);
CREATE INDEX idx_cats_gender ON cats(gender);                    -- 新增：性别索引
CREATE INDEX idx_cats_is_neutered ON cats(is_neutered);              -- 新增：绝育状态索引
CREATE INDEX idx_cats_university_id ON cats(university_id);            -- 新增：大学关联索引
CREATE INDEX idx_cats_campus_id ON cats(campus_id);                  -- 新增：校区关联索引

-- 猫咪图片索引
CREATE INDEX idx_cat_images_cat_id ON cat_images(cat_id);
CREATE INDEX idx_cat_images_sort_order ON cat_images(cat_id, sort_order);

-- 评论相关索引
CREATE INDEX idx_comments_cat_id ON comments(cat_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_root_comment_id ON comments(root_comment_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);

-- 点赞相关索引
CREATE INDEX idx_comment_likes_comment_id ON comment_likes(comment_id);
CREATE INDEX idx_comment_likes_user_id ON comment_likes(user_id);
CREATE INDEX idx_cat_likes_cat_id ON cat_likes(cat_id);
CREATE INDEX idx_cat_likes_user_id ON cat_likes(user_id);

-- 标签相关索引
CREATE INDEX idx_cat_tags_cat_id ON cat_tags(cat_id);
CREATE INDEX idx_cat_tags_tag_id ON cat_tags(tag_id);
```

### 3. RLS 安全策略

```sql
-- =============================================
-- RLS (Row Level Security) 策略
-- =============================================

-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_tags ENABLE ROW LEVEL SECURITY;

-- users 表策略
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- cats 表策略
CREATE POLICY "Anyone can view cats" ON cats
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create cats" ON cats
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Cat creators can update own cats" ON cats
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Cat creators can delete own cats" ON cats
    FOR DELETE USING (auth.uid() = created_by);

-- cat_images 表策略
CREATE POLICY "Anyone can view cat images" ON cat_images
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can upload cat images" ON cat_images
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM cats
            WHERE cats.id = cat_images.cat_id
            AND cats.created_by = auth.uid()
        )
    );

CREATE POLICY "Cat creators can manage cat images" ON cat_images
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM cats
            WHERE cats.id = cat_images.cat_id
            AND cats.created_by = auth.uid()
        )
    );

-- comments 表策略
CREATE POLICY "Anyone can view comments" ON comments
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create comments" ON comments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Comment authors can update own comments" ON comments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Comment authors can delete own comments" ON comments
    FOR DELETE USING (auth.uid() = user_id);

-- comment_likes 表策略
CREATE POLICY "Anyone can view comment likes" ON comment_likes
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage own comment likes" ON comment_likes
    FOR ALL USING (auth.uid() = user_id);

-- cat_likes 表策略
CREATE POLICY "Anyone can view cat likes" ON cat_likes
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage own cat likes" ON cat_likes
    FOR ALL USING (auth.uid() = user_id);

-- cat_tags 表策略
CREATE POLICY "Anyone can view cat tags" ON cat_tags
    FOR SELECT USING (true);

CREATE POLICY "Cat creators can manage cat tags" ON cat_tags
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM cats
            WHERE cats.id = cat_tags.cat_id
            AND cats.created_by = auth.uid()
        )
    );

-- universities 和 campuses 表（只读，公开访问）
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view universities" ON universities
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view campuses" ON campuses
    FOR SELECT USING (true);

-- tags 表（只读，公开访问）
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view tags" ON tags
    FOR SELECT USING (true);
```

### 4. 存储函数

```sql
-- =============================================
-- 存储函数
-- =============================================

-- 获取猫咪列表及统计信息（增强版）
CREATE OR REPLACE FUNCTION get_cats_with_stats(
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,                           -- 新增：性别
    is_neutered BOOLEAN,                         -- 新增：绝育状态
    location_name TEXT,
    university_id UUID,                           -- 新增：大学关联
    campus_id UUID,                               -- 新增：校区关联
    likes_count BIGINT,
    last_active_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    cover_images JSONB,
    tags JSONB,
    created_by_user JSONB,
    university JSONB,                              -- 新增：大学信息
    campus JSONB,                                  -- 新增：校区信息
    is_liked BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cats.id,
        cats.name,
        cats.description,
        cats.status,
        cats.gender,                                 -- 新增：性别
        cats.is_neutered,                             -- 新增：绝育状态
        cats.location_name,
        cats.university_id,                             -- 新增：大学关联
        cats.campus_id,                                 -- 新增：校区关联
        cats.likes_count,
        cats.last_active_at,
        cats.created_by,
        cats.created_at,
        cats.updated_at,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', ci.id,
                    'url', ci.url,
                    'thumbnail_url', ci.thumbnail_url,
                    'width', ci.width,
                    'height', ci.height
                ) ORDER BY ci.sort_order
            )
            FROM cat_images ci
            WHERE ci.cat_id = cats.id
        ) as cover_images,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', t.id,
                    'name', t.name,
                    'color', t.color
                )
            )
            FROM cat_tags ct
            JOIN tags t ON ct.tag_id = t.id
            WHERE ct.cat_id = cats.id
        ) as tags,
        (
            SELECT jsonb_build_object(
                'id', u.id,
                'name', u.name,
                'avatar_url', u.avatar_url
            )
            FROM users u
            WHERE u.id = cats.created_by
        ) as created_by_user,
        (
            SELECT jsonb_build_object(
                'id', u.id,
                'name', u.name
            )
            FROM universities u
            WHERE u.id = cats.university_id
        ) as university,                                   -- 新增：大学信息
        (
            SELECT jsonb_build_object(
                'id', c.id,
                'name', c.name
            )
            FROM campuses c
            WHERE c.id = cats.campus_id
        ) as campus,                                      -- 新增：校区信息
        EXISTS (
            SELECT 1 FROM cat_likes cl
            WHERE cl.cat_id = cats.id
            AND cl.user_id = auth.uid()
        ) as is_liked
    FROM cats
    ORDER BY cats.last_active_at DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 获取单个猫咪详情（增强版）
CREATE OR REPLACE FUNCTION get_cat_by_id(p_cat_id UUID)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,                                 -- 新增：性别
    is_neutered BOOLEAN,                               -- 新增：绝育状态
    location_name TEXT,
    university_id UUID,                               -- 新增：大学关联
    campus_id UUID,                                   -- 新增：校区关联
    likes_count BIGINT,
    last_active_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    cover_images JSONB,
    tags JSONB,
    created_by_user JSONB,
    university JSONB,                                   -- 新增：大学信息
    campus JSONB,                                      -- 新增：校区信息
    is_liked BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cats.id,
        cats.name,
        cats.description,
        cats.status,
        cats.gender,                                     -- 新增：性别
        cats.is_neutered,                                 -- 新增：绝育状态
        cats.location_name,
        cats.university_id,                                 -- 新增：大学关联
        cats.campus_id,                                     -- 新增：校区关联
        cats.likes_count,
        cats.last_active_at,
        cats.created_by,
        cats.created_at,
        cats.updated_at,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', ci.id,
                    'url', ci.url,
                    'thumbnail_url', ci.thumbnail_url,
                    'width', ci.width,
                    'height', ci.height
                ) ORDER BY ci.sort_order
            )
            FROM cat_images ci
            WHERE ci.cat_id = cats.id
        ) as cover_images,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', t.id,
                    'name', t.name,
                    'color', t.color
                )
            )
            FROM cat_tags ct
            JOIN tags t ON ct.tag_id = t.id
            WHERE ct.cat_id = cats.id
        ) as tags,
        (
            SELECT jsonb_build_object(
                'id', u.id,
                'name', u.name,
                'avatar_url', u.avatar_url
            )
            FROM users u
            WHERE u.id = cats.created_by
        ) as created_by_user,
        (
            SELECT jsonb_build_object(
                'id', u.id,
                'name', u.name
            )
            FROM universities u
            WHERE u.id = cats.university_id
        ) as university,                                   -- 新增：大学信息
        (
            SELECT jsonb_build_object(
                'id', c.id,
                'name', c.name
            )
            FROM campuses c
            WHERE c.id = cats.campus_id
        ) as campus,                                      -- 新增：校区信息
        EXISTS (
            SELECT 1 FROM cat_likes cl
            WHERE cl.cat_id = cats.id
            AND cl.user_id = auth.uid()
        ) as is_liked
    FROM cats
    WHERE cats.id = p_cat_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 切换猫咪点赞（修复类型问题）
CREATE OR REPLACE FUNCTION toggle_cat_like(p_cat_id UUID)
RETURNS TABLE(is_liked BOOLEAN, likes_count BIGINT) AS $$
DECLARE
    current_user_id UUID := auth.uid();
    like_exists BOOLEAN;
    current_likes_count BIGINT;
BEGIN
    -- 检查是否已点赞
    SELECT EXISTS(
        SELECT 1 FROM cat_likes
        WHERE cat_id = p_cat_id AND user_id = current_user_id
    ) INTO like_exists;

    -- 获取当前点赞数
    SELECT likes_count INTO current_likes_count
    FROM cats WHERE id = p_cat_id;

    IF like_exists THEN
        -- 取消点赞
        DELETE FROM cat_likes
        WHERE cat_id = p_cat_id AND user_id = current_user_id;

        RETURN QUERY SELECT FALSE, GREATEST(0, current_likes_count - 1);
    ELSE
        -- 添加点赞
        INSERT INTO cat_likes (cat_id, user_id)
        VALUES (p_cat_id, current_user_id);

        RETURN QUERY SELECT TRUE, current_likes_count + 1;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 切换评论点赞
CREATE OR REPLACE FUNCTION toggle_comment_like(p_comment_id UUID)
RETURNS TABLE(is_liked BOOLEAN, likes_count BIGINT) AS $$
DECLARE
    current_user_id UUID := auth.uid();
    like_exists BOOLEAN;
BEGIN
    -- 检查是否已点赞
    SELECT EXISTS(
        SELECT 1 FROM comment_likes
        WHERE comment_id = p_comment_id AND user_id = current_user_id
    ) INTO like_exists;

    IF like_exists THEN
        -- 取消点赞
        DELETE FROM comment_likes
        WHERE comment_id = p_comment_id AND user_id = current_user_id;

        -- 更新点赞计数
        UPDATE comments
        SET likes_count = likes_count - 1
        WHERE id = p_comment_id;

        RETURN QUERY SELECT FALSE, (SELECT likes_count FROM comments WHERE id = p_comment_id);
    ELSE
        -- 添加点赞
        INSERT INTO comment_likes (comment_id, user_id)
        VALUES (p_comment_id, current_user_id);

        -- 更新点赞计数
        UPDATE comments
        SET likes_count = likes_count + 1
        WHERE id = p_comment_id;

        RETURN QUERY SELECT TRUE, (SELECT likes_count FROM comments WHERE id = p_comment_id);
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 5. 初始数据

```sql
-- =============================================
-- 初始数据
-- =============================================

-- 插入大学数据
INSERT INTO universities (name) VALUES
('北京大学'),
('清华大学'),
('复旦大学'),
('上海交通大学'),
('浙江大学'),
('南京大学'),
('中山大学'),
('华中科技大学'),
('西安交通大学'),
('哈尔滨工业大学');

-- 插入校区数据
INSERT INTO campuses (university_id, name) VALUES
-- 北京大学
((SELECT id FROM universities WHERE name = '北京大学'), '主校区'),
((SELECT id FROM universities WHERE name = '北京大学'), '医学部校区'),
-- 清华大学
((SELECT id FROM universities WHERE name = '清华大学'), '主校区'),
((SELECT id FROM universities WHERE name = '清华大学'), '昌平校区'),
-- 复旦大学
((SELECT id FROM universities WHERE name = '复旦大学'), '邯郸校区'),
((SELECT id FROM universities WHERE name = '复旦大学'), '江湾校区'),
((SELECT id FROM universities WHERE name = '复旦大学'), '枫林校区'),
-- 上海交通大学
((SELECT id FROM universities WHERE name = '上海交通大学'), '闵行校区'),
((SELECT id FROM universities WHERE name = '上海交通大学'), '徐汇校区'),
((SELECT id FROM universities WHERE name = '上海交通大学'), '卢湾校区'),
-- 浙江大学
((SELECT id FROM universities WHERE name = '浙江大学'), '紫金港校区'),
((SELECT id FROM universities WHERE name = '浙江大学'), '玉泉校区'),
((SELECT id FROM universities WHERE name = '浙江大学'), '西溪校区'),
((SELECT id FROM universities WHERE name = '浙江大学'), '华家池校区'),
((SELECT id FROM universities WHERE name = '浙江大学'), '舟山校区'),
((SELECT id FROM universities WHERE name = '浙江大学'), '海宁国际校区');

-- 插入系统标签
INSERT INTO tags (name, color) VALUES
('亲人', '#22C55E'),
('高冷', '#3B82F6'),
('贪吃', '#F59E0B'),
('活泼', '#EF4444'),
('慵懒', '#8B5CF6'),
('聪明', '#06B6D4'),
('粘人', '#EC4899'),
('独立', '#6B7280'),
('好奇', '#F97316'),
('温顺', '#84CC16'),
('橘猫', '#FB923C'),
('三花', '#A78BFA'),
('狸花', '#60A5FA'),
('黑猫', '#1F2937'),
('白猫', '#F3F4F6'),
('奶牛', '#4B5563'),
('暹罗', '#92400E'),
('英短', '#7C3AED'),
('美短', '#DC2626'),
('布偶', '#BE185D'),
('公猫', '#10B981'),     -- 新增：性别标签
('母猫', '#EC4899'),     -- 新增：性别标签
('已绝育', '#059669'),   -- 新增：绝育状态标签
('未绝育', '#F59E0B');   -- 新增：绝育状态标签
```

---

## 🔧 代码修改指南

### 1. 修复用户注册流程

**文件**: `hooks/auth/use-register.ts`

**问题**: 第25-33行的用户表插入代码被注释了

**修改**:

```typescript
// 取消注释并修改为：
const { error: dbError } = await supabase.from("users").insert({
  id: authData.user.id,
  email: values.email,
  name: values.name,
  university_id: values.universityId,
  campus_id: values.campusId,
});

if (dbError) throw dbError;
```

**完整修改后的函数**:

```typescript
const useRegister = () => {
  return useMutation({
    mutationFn: async (values: RegisterForm) => {
      // 1. 创建 Auth 账号
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
      });

      if (authError) {
        throw authError;
      }

      if (authData.session == null) {
        throw new Error("该邮箱已被注册");
      }

      // 2. 插入用户扩展信息
      const { error: dbError } = await supabase.from("users").insert({
        id: authData.user.id,
        email: values.email,
        name: values.name,
        university_id: values.universityId,
        campus_id: values.campusId,
      });

      if (dbError) throw dbError;

      return authData;
    },
  });
};
```

### 2. 更新用户数据获取

**文件**: `hooks/auth/use-user.ts`

**问题**: 只获取 Auth 用户信息，缺少扩展的用户资料

**修改**:

```typescript
const useUser = () => {
  return useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        return null;
      }

      // 获取完整的用户信息，包括大学和校区
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select(
          `
          *,
          university:universities(id, name),
          campus:campuses(id, name)
        `,
        )
        .eq("id", session.user.id)
        .single();

      if (userError) {
        // 如果用户表没有数据，返回基础 Auth 信息
        return session.user;
      }

      return {
        ...session.user,
        ...userData,
      };
    },
    staleTime: Infinity,
  });
};
```

### 3. 验证服务层兼容性

**文件**: `services/cats.ts`

**检查点**:

- ✅ `get_cats_with_stats` 函数调用正确
- ✅ `toggle_cat_like` 函数调用正确
- ✅ 查询语句与数据库 schema 匹配

**文件**: `services/comments.ts`

**检查点**:

- ✅ 评论查询语句正确
- ✅ 楼中楼逻辑与数据库设计匹配
- ✅ 点赞切换逻辑正确

---

## ✅ 验证程序

### 1. 数据库验证

```sql
-- 验证表是否创建成功
SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 验证索引是否创建成功
SELECT indexname, tablename
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- 验证 RLS 策略是否启用
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 验证初始数据
SELECT 'universities' as table_name, COUNT(*) as count FROM universities
UNION ALL
SELECT 'campuses', COUNT(*) FROM campuses
UNION ALL
SELECT 'tags', COUNT(*) FROM tags;
```

### 2. 功能验证

#### 用户注册测试

```typescript
// 测试数据
const testUser = {
  email: "test@example.com",
  password: "test123456",
  name: "测试用户",
  universityId: "university-id", // 从数据库获取实际ID
  campusId: "campus-id", // 从数据库获取实际ID
};

// 预期结果
// 1. Supabase Auth 创建用户成功
// 2. users 表插入数据成功
// 3. use-user hook 返回完整用户信息
```

#### 猫咪功能测试

```typescript
// 测试获取猫咪列表
const cats = await catsService.getCats({ pageParam: 0 });
// 预期：返回猫咪数组，包含图片、标签、点赞状态

// 测试点赞功能
const result = await catsService.toggleLike("cat-id");
// 预期：返回 { is_liked: boolean, likes_count: number }
```

#### 评论功能测试

```typescript
// 测试获取评论
const comments = await commentsService.getComments("cat-id");
// 预期：返回评论数组，包含用户信息、点赞状态

// 测试添加评论
const comment = await commentsService.addComment("cat-id", {
  content: "测试评论",
  parent_id: null,
});
// 预期：返回新创建的评论对象
```

### 3. 性能验证

```sql
-- 检查查询性能
EXPLAIN ANALYZE SELECT * FROM get_cats_with_stats(20, 0);

-- 检查索引使用情况
EXPLAIN ANALYZE
SELECT c.*, u.name as creator_name
FROM cats c
JOIN users u ON c.created_by = u.id
ORDER BY c.last_active_at DESC
LIMIT 20;
```

---

## 🚨 故障排除指南

### 常见问题及解决方案

#### 1. SQL 执行失败

**问题**: `relation "users" does not exist`
**原因**: 表创建失败或顺序错误
**解决**:

- 检查 SQL 语法错误
- 确保按顺序执行（先创建基础表，再创建关联表）
- 查看执行日志中的具体错误信息

#### 2. RLS 策略问题

**问题**: `permission denied for relation users`
**原因**: RLS 策略配置错误或用户未认证
**解决**:

- 检查用户是否已登录 (`auth.uid()` 不为 null)
- 验证 RLS 策略条件是否正确
- 临时禁用 RLS 测试：`ALTER TABLE users DISABLE ROW LEVEL SECURITY;`

#### 3. 用户注册失败

**问题**: 注册成功但用户表没有数据
**原因**: 邮件验证导致 session 为 null
**解决**:

```typescript
// 在注册后添加用户信息，即使需要邮件验证
const { error: dbError } = await supabase.from("users").insert({
  id: authData.user.id, // 使用 user.id 而不是 session
  email: values.email,
  name: values.name,
  university_id: values.universityId,
  campus_id: values.campusId,
});
```

#### 4. 查询返回空数据

**问题**: `get_cats_with_stats` 返回空数组
**原因**: 没有测试数据或权限问题
**解决**:

- 插入测试猫咪数据
- 检查 RLS 策略是否允许公开访问
- 验证函数是否正确创建

#### 5. 类型不匹配

**问题**: TypeScript 类型错误
**原因**: 数据库字段与类型定义不匹配
**解决**:

- 对比数据库 schema 和 TypeScript 类型
- 更新类型定义文件
- 使用 `SELECT *` 检查实际返回的字段

#### 6. 性能问题

**问题**: 查询响应慢
**原因**: 缺少索引或查询效率低
**解决**:

- 检查查询执行计划
- 添加必要的索引
- 优化复杂查询

### 调试工具

#### 1. Supabase Dashboard

- **Table Editor**: 查看数据和表结构
- **SQL Editor**: 执行测试查询
- **Logs**: 查看错误日志
- **Authentication**: 检查用户状态

#### 2. 浏览器开发者工具

- **Network**: 检查 API 请求和响应
- **Console**: 查看前端错误信息
- **Application**: 检查本地存储和认证状态

#### 3. React DevTools

- **Components**: 检查组件状态和 props
- **Profiler**: 分析性能问题

---

## 📋 迁移检查清单

### Phase 1: 数据库设置

- [ ] 执行完整 SQL 脚本
- [ ] 验证所有表创建成功
- [ ] 检查索引创建完成
- [ ] 确认 RLS 策略启用
- [ ] 插入初始数据
- [ ] 测试存储函数

### Phase 2: 代码修改

### Phase 2: 代码修改（包含猫咪表增强）

**基础认证修复（BLOCKING）**

- [ ] 修复 `use-register.ts` 邮件验证逻辑
- [ ] 创建 `lib/auth-helpers.ts` 认证辅助工具
- [ ] 修复 `services/comments.ts` 硬编码用户ID
- [ ] 更新 `services/cats.ts` 认证上下文
- [ ] 更新 `use-user.ts` 完整用户信息获取

**猫咪表增强（新需求）**

- [ ] 更新 `types/cat.ts` 添加CatGender类型 + 大学/校区关联
- [ ] 修复 `services/cats.ts` 支持新字段（gender, is_neutered, location_id）
- [ ] 更新 `data/mock.ts` 同步Mock数据
- [ ] 更新 `lib/validations.ts` 添加猫咪表单验证

**兼容性验证**

- [ ] 验证 `services/cats.ts` 兼容性
- [ ] 验证 `services/comments.ts` 兼容性
- [ ] 检查 TypeScript 类型定义一致性

### Phase 3: 功能测试

- [ ] 用户注册/登录流程
- [ ] 猫咪列表显示
- [ ] 猫咪详情页面
- [ ] 点赞功能
- [ ] 评论功能
- [ ] 楼中楼回复
- [ ] 数据持久化

### Phase 4: 性能和安全

- [ ] 查询响应时间测试
- [ ] RLS 权限验证
- [ ] 并发访问测试
- [ ] 错误处理验证

---

## 🎉 迁移完成

完成以上所有步骤后，Mewiki 应用将成功从 Mock 数据迁移到 Supabase 数据库，具备：

- ✅ 完整的用户认证和资料管理
- ✅ 数据持久化和实时同步
- ✅ 安全的访问控制和权限管理
- ✅ 高性能的查询和索引优化
- ✅ 可扩展的数据库架构

**下一步建议**:

1. 监控数据库性能和使用情况
2. 根据实际使用情况优化索引
3. 考虑添加数据备份策略
4. 规划高级功能（如图片审核、通知系统等）

---

## 📞 技术支持

如果在迁移过程中遇到问题，可以：

1. 查看 [Supabase 官方文档](https://supabase.com/docs)
2. 检查项目 GitHub Issues
3. 使用 Supabase Dashboard 的 Logs 查看详细错误信息
4. 在 SQL Editor 中逐步测试 SQL 脚本

**记住**: 作为 Supabase 新手，遇到问题是正常的。逐步验证每个步骤，确保数据库结构正确后再进行代码修改。
