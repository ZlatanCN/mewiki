# Database Schema 设计文档

**版本：** 1.4.0 | **创建日期：** 2026-01-18 | **状态：** 生产级方案（多大学 + 点赞评论 + 评论点赞 + 注册校区选择）

---

## 一、概述

本文档定义 Mewiki（校园猫咪建档平台）的完整数据库 Schema 设计。数据库采用 PostgreSQL（Supabase），包含完整的表结构、约束、索引、RLS 策略和初始数据。

### 1.1 设计原则

| 原则       | 说明                     |
| ---------- | ------------------------ |
| **范式化** | 合理拆分表，避免数据冗余 |
| **可扩展** | 预留扩展字段和关联表     |
| **安全性** | RLS 行级安全策略         |
| **审计性** | 版本历史完整记录         |

### 1.2 表清单

| 序号 | 表名            | 说明     | 核心功能           |
| ---- | --------------- | -------- | ------------------ |
| 1    | `universities`  | 大学表   | 大学定义与管理     |
| 2    | `users`         | 用户表   | 用户认证与信息     |
| 3    | `campuses`      | 校区表   | 校区定义与地理围栏 |
| 4    | `cats`          | 猫咪表   | 猫咪档案主表       |
| 5    | `cat_versions`  | 版本历史 | 猫咪档案修改记录   |
| 6    | `cat_images`    | 猫咪图片 | 图片存储与审核     |
| 7    | `tags`          | 标签表   | 标签定义           |
| 8    | `cat_tags`      | 标签关联 | 猫咪-标签多对多    |
| 9    | `cat_likes`     | 猫咪点赞 | 用户点赞猫咪       |
| 10   | `comment_likes` | 评论点赞 | 用户点赞评论       |
| 11   | `comments`      | 评论表   | 用户评论猫咪       |
| 12   | `checkins`      | 打卡记录 | 用户打卡轨迹       |
| 13   | `reservations`  | 预约记录 | 预约与领养         |
| 14   | `follows`       | 关注表   | 用户关注猫咪       |
| 15   | `notifications` | 通知表   | 通知消息           |

---

## 二、ER 图

```mermaid
erDiagram
  %% 大学表
  universities {
    uuid id PK
    text name
    boolean is_active
    timestamptz created_at
  }

  %% 用户表
  users {
    uuid id PK
    uuid university_id FK
    text email UK
    text name
    text avatar_url
    boolean is_admin
    boolean is_active
    timestamptz created_at
    timestamptz updated_at
  }

  %% 校区表
  campuses {
    uuid id PK
    uuid university_id FK
    text name
    jsonb boundary
    decimal center_latitude
    decimal center_longitude
    integer radius_meters
    boolean is_active
    timestamptz created_at
  }

  %% 猫咪表
  cats {
    uuid id PK
    text name
    text status
    uuid campus_id FK
    text location_name
    decimal latitude
    decimal longitude
    text description
    timestamptz last_active_at
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at
  }

  %% 猫咪版本历史
  cat_versions {
    uuid id PK
    uuid cat_id FK
    jsonb data
    uuid edited_by FK
    text edit_summary
    timestamptz created_at
  }

  %% 猫咪图片
  cat_images {
    uuid id PK
    uuid cat_id FK
    text url
    text thumbnail_url
    text caption
    text status
    text rejection_reason
    uuid uploaded_by FK
    uuid approved_by FK
    timestamptz created_at
    timestamptz approved_at
  }

  %% 标签表
  tags {
    uuid id PK
    text name UK
    text color
    text icon
    boolean is_system
    timestamptz created_at
  }

  %% 猫咪标签关联
  cat_tags {
    uuid cat_id FK
    uuid tag_id FK
    uuid added_by FK
    timestamptz created_at
  }

  %% 打卡记录
  checkins {
    uuid id PK
    uuid cat_id FK
    uuid user_id FK
    decimal latitude
    decimal longitude
    text image_url
    text note
    timestamptz created_at
  }

  %% 预约记录
  reservations {
    uuid id PK
    uuid cat_id FK
    uuid user_id FK
    text status
    text note
    uuid approved_by FK
    timestamptz approved_at
    timestamptz created_at
    timestamptz updated_at
  }

  %% 关注表
  follows {
    uuid id PK
    uuid user_id FK
    uuid cat_id FK
    timestamptz created_at
  }

  %% 通知表
  notifications {
    uuid id PK
    uuid user_id FK
    text type
    text title
    text message
    jsonb data
    boolean is_read
    timestamptz created_at
  }

  %% 点赞表（猫咪点赞）
  cat_likes {
    uuid id PK
    uuid user_id FK
    uuid cat_id FK
    timestamptz created_at
  }

  %% 评论点赞表
  comment_likes {
    uuid id PK
    uuid user_id FK
    uuid comment_id FK
    timestamptz created_at
  }

  %% 评论表
  comments {
    uuid id PK
    uuid cat_id FK
    uuid user_id FK
    text content
    uuid parent_id FK
    timestamptz created_at
    timestamptz updated_at
  }

  %% 关系定义
  universities ||--o{ users : "has"
  universities ||--o{ campuses : "has"
  campuses ||--o{ cats : "has"
  users ||--o{ cats : "created_by"
  users ||--o{ cat_versions : "edited_by"
  cats ||--o{ cat_versions : "has"
  cats ||--o{ cat_images : "has"
  cats ||--o{ cat_likes : "has"
  cats ||--o{ comments : "has"
  cats ||--o{ checkins : "has"
  cats ||--o{ reservations : "has"
  cats ||--o{ cat_tags : "has"
  cats ||--o{ follows : "has"
  users ||--o{ cat_likes : "has"
  users ||--o{ comment_likes : "has"
  users ||--o{ comments : "has"
  users ||--o{ reservations : "has"
  users ||--o{ checkins : "has"
  users ||--o{ follows : "has"
  users ||--o{ notifications : "has"
  tags ||--o{ cat_tags : "has"
  comments ||--o{ comment_likes : "has"
  comments ||--o{ comments : "replies"
```

---

## 三、表结构详细定义

### 3.1 universities（大学表）

大学表存储所有大学信息，支持多大学场景。

```sql
CREATE TABLE universities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_universities_name ON universities(name);
CREATE INDEX idx_universities_is_active ON universities(is_active);
```

#### 字段说明

| 字段         | 类型        | 约束                    | 说明         |
| ------------ | ----------- | ----------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY             | 大学唯一标识 |
| `name`       | TEXT        | NOT NULL, UNIQUE        | 大学名称     |
| `is_active`  | BOOLEAN     | NOT NULL, DEFAULT TRUE  | 是否启用     |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | 创建时间     |

#### 初始数据

```sql
-- 默认大学（请修改为实际大学名称）
INSERT INTO universities (name)
VALUES ('我的大学')
ON CONFLICT (name) DO NOTHING;
```

---

### 3.2 users（用户表）

用户表存储所有注册用户信息，包含普通用户和管理员。

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_users_university_id ON users(university_id);
CREATE INDEX idx_users_campus_id ON users(campus_id);

-- 更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

#### 字段说明

| 字段            | 类型        | 约束                              | 说明                           |
| --------------- | ----------- | --------------------------------- | ------------------------------ |
| `id`            | UUID        | PRIMARY KEY                       | 用户唯一标识                   |
| `university_id` | UUID        | NOT NULL, REFERENCES universities | 关联大学                       |
| `campus_id`     | UUID        | REFERENCES campuses               | 关联校区                       |
| `email`         | TEXT        | NOT NULL, UNIQUE                  | 登录邮箱（Supabase Auth 同步） |
| `name`          | TEXT        | NOT NULL                          | 用户昵称                       |
| `avatar_url`    | TEXT        | -                                 | 自定义头像 URL，为空使用默认   |
| `is_admin`      | BOOLEAN     | NOT NULL, DEFAULT FALSE           | 是否管理员                     |
| `is_active`     | BOOLEAN     | NOT NULL, DEFAULT TRUE            | 账户是否启用（可被管理员封禁） |
| `created_at`    | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()           | 创建时间                       |
| `updated_at`    | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()           | 更新时间                       |

#### 初始数据

```sql
-- 默认管理员（请修改初始邮箱）
INSERT INTO users (university_id, email, name, is_admin)
SELECT id, 'admin@mewiki.app', '系统管理员', TRUE
FROM universities
LIMIT 1
ON CONFLICT (email) DO NOTHING;
```

---

### 3.3 campuses（校区表）

校区表存储所有校区信息，支持多校区多大学场景。

```sql
CREATE TABLE campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  boundary JSONB, -- 地理围栏，简化版存储多边形坐标
  center_latitude DECIMAL(10, 7),
  center_longitude DECIMAL(10, 7),
  radius_meters INTEGER, -- 校区半径（米），用于判断是否在校园内
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_campuses_university_id ON campuses(university_id);
CREATE INDEX idx_campuses_name ON campuses(name);
CREATE INDEX idx_campuses_is_active ON campuses(is_active);
```

#### 字段说明

| 字段               | 类型          | 约束                    | 说明                           |
| ------------------ | ------------- | ----------------------- | ------------------------------ |
| `id`               | UUID          | PRIMARY KEY             | 校区唯一标识                   |
| `university_id`    | UUID          | NOT NULL, REFERENCES    | 关联大学                       |
| `name`             | TEXT          | NOT NULL                | 校区名称（如"主校区"、"东区"） |
| `boundary`         | JSONB         | -                       | 地理围栏（可选，多边形坐标）   |
| `center_latitude`  | DECIMAL(10,7) | -                       | 校区中心纬度                   |
| `center_longitude` | DECIMAL(10,7) | -                       | 校区中心经度                   |
| `radius_meters`    | INTEGER       | -                       | 校区半径（判断是否在校园内）   |
| `is_active`        | BOOLEAN       | NOT NULL, DEFAULT TRUE  | 是否启用                       |
| `created_at`       | TIMESTAMPTZ   | NOT NULL, DEFAULT NOW() | 创建时间                       |

#### 初始数据

```sql
-- 单校区示例（关联默认大学）
INSERT INTO campuses (university_id, name, center_latitude, center_longitude, radius_meters)
SELECT id, '主校区', 23.0000000, 113.0000000, 2000
FROM universities
LIMIT 1
ON CONFLICT DO NOTHING;
```

---

### 3.4 cats（猫咪表）

猫咪表是核心表，存储猫咪档案的当前状态。

```sql
CREATE TABLE cats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('campus', 'reserved', 'graduated', 'deceased')),
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
  location_name TEXT, -- 位置描述，如"南区食堂门口"
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  description TEXT,
  last_active_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_cats_status ON cats(status);
CREATE INDEX idx_cats_campus_id ON cats(campus_id);
CREATE INDEX idx_cats_created_by ON cats(created_by);
CREATE INDEX idx_cats_created_at ON cats(created_at DESC);
CREATE INDEX idx_cats_location ON cats USING GIST (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326));

-- 更新时间触发器
CREATE TRIGGER update_cats_updated_at
  BEFORE UPDATE ON cats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

#### 字段说明

| 字段             | 类型          | 约束                    | 说明                                     |
| ---------------- | ------------- | ----------------------- | ---------------------------------------- |
| `id`             | UUID          | PRIMARY KEY             | 猫咪唯一标识                             |
| `name`           | TEXT          | NOT NULL                | 猫咪名字                                 |
| `status`         | TEXT          | NOT NULL, CHECK         | 状态：campus/reserved/graduated/deceased |
| `campus_id`      | UUID          | REFERENCES campuses     | 所属校区                                 |
| `location_name`  | TEXT          | -                       | 位置描述                                 |
| `latitude`       | DECIMAL(10,7) | -                       | 精确纬度                                 |
| `longitude`      | DECIMAL(10,7) | -                       | 精确经度                                 |
| `description`    | TEXT          | -                       | 猫咪描述                                 |
| `last_active_at` | TIMESTAMPTZ   | -                       | 最后活跃时间（打卡更新）                 |
| `created_by`     | UUID          | REFERENCES users        | 创建者                                   |
| `created_at`     | TIMESTAMPTZ   | NOT NULL, DEFAULT NOW() | 创建时间                                 |
| `updated_at`     | TIMESTAMPTZ   | NOT NULL, DEFAULT NOW() | 更新时间                                 |

#### 状态说明

| 状态        | 中文   | 说明           |
| ----------- | ------ | -------------- |
| `campus`    | 在校   | 猫咪还在校园内 |
| `reserved`  | 已预约 | 已被预约领养   |
| `graduated` | 已毕业 | 已被成功领养   |
| `deceased`  | 已离世 | 猫咪已去世     |

---

### 3.4 cat_versions（猫咪版本历史表）

版本历史表记录猫咪档案的所有修改，支持审计和回滚。

```sql
CREATE TABLE cat_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  data JSONB NOT NULL, -- 完整的猫咪快照
  diff JSONB, -- 修改内容（可选）
  edited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  edit_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_cat_versions_cat_id ON cat_versions(cat_id);
CREATE INDEX idx_cat_versions_created_at ON cat_versions(created_at DESC);
CREATE INDEX idx_cat_versions_edited_by ON cat_versions(edited_by);
```

#### 字段说明

| 字段           | 类型        | 约束                      | 说明               |
| -------------- | ----------- | ------------------------- | ------------------ |
| `id`           | UUID        | PRIMARY KEY               | 版本唯一标识       |
| `cat_id`       | UUID        | NOT NULL, REFERENCES cats | 关联猫咪           |
| `data`         | JSONB       | NOT NULL                  | 完整的猫咪数据快照 |
| `diff`         | JSONB       | -                         | 变更内容（可选项） |
| `edited_by`    | UUID        | REFERENCES users          | 修改者             |
| `edit_summary` | TEXT        | -                         | 修改摘要           |
| `created_at`   | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()   | 创建时间           |

#### 设计说明

- 每次 `cats` 表的 UPDATE 操作都会触发插入一条记录
- `data` 字段存储完整的猫咪快照，便于完整恢复
- 可选 `diff` 字段用于存储变更内容，节省空间

---

### 3.5 cat_images（猫咪图片表）

图片表存储猫咪的所有图片，支持审核流程。

```sql
CREATE TABLE cat_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT, -- 缩略图 URL
  caption TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ
);

-- 索引
CREATE INDEX idx_cat_images_cat_id ON cat_images(cat_id);
CREATE INDEX idx_cat_images_status ON cat_images(status);
CREATE INDEX idx_cat_images_uploaded_by ON cat_images(uploaded_by);
CREATE INDEX idx_cat_images_created_at ON cat_images(created_at DESC);
```

#### 字段说明

| 字段               | 类型        | 约束                        | 说明         |
| ------------------ | ----------- | --------------------------- | ------------ |
| `id`               | UUID        | PRIMARY KEY                 | 图片唯一标识 |
| `cat_id`           | UUID        | NOT NULL, REFERENCES cats   | 关联猫咪     |
| `url`              | TEXT        | NOT NULL                    | 原图 URL     |
| `thumbnail_url`    | TEXT        | -                           | 缩略图 URL   |
| `caption`          | TEXT        | -                           | 图片描述     |
| `status`           | TEXT        | NOT NULL, DEFAULT 'pending' | 审核状态     |
| `rejection_reason` | TEXT        | -                           | 驳回原因     |
| `uploaded_by`      | UUID        | REFERENCES users            | 上传者       |
| `approved_by`      | UUID        | REFERENCES users            | 审核者       |
| `created_at`       | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()     | 上传时间     |
| `approved_at`      | TIMESTAMPTZ | -                           | 审核时间     |

#### 审核状态说明

| 状态       | 说明   |
| ---------- | ------ |
| `pending`  | 待审核 |
| `approved` | 已通过 |
| `rejected` | 已驳回 |

---

### 3.6 tags（标签表）

标签表存储所有可用的标签定义。

```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#6B7280', -- 默认灰色
  icon TEXT, -- 图标名称（可选）
  is_system BOOLEAN NOT NULL DEFAULT FALSE, -- 系统标签不可删除
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_tags_is_system ON tags(is_system);
```

#### 字段说明

| 字段         | 类型        | 约束                        | 说明         |
| ------------ | ----------- | --------------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY                 | 标签唯一标识 |
| `name`       | TEXT        | NOT NULL, UNIQUE            | 标签名称     |
| `color`      | TEXT        | NOT NULL, DEFAULT '#6B7280' | 标签颜色     |
| `icon`       | TEXT        | -                           | 图标名称     |
| `is_system`  | BOOLEAN     | NOT NULL, DEFAULT FALSE     | 是否系统标签 |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()     | 创建时间     |

#### 初始数据

```sql
-- 系统标签（不可删除）
INSERT INTO tags (name, color, is_system) VALUES
  ('亲人', '#22C55E', TRUE),
  ('高冷', '#6B7280', TRUE),
  ('橘猫', '#F59E0B', TRUE),
  ('奶牛', '#2D3436', TRUE),
  ('狸花', '#EAB308', TRUE),
  ('白猫', '#F3F4F6', TRUE),
  ('玳瑁', '#8B5CF6', TRUE),
  ('三花', '#EC4899', TRUE)
ON CONFLICT (name) DO NOTHING;
```

---

### 3.7 cat_tags（猫咪标签关联表）

多对多关联表，连接猫咪和标签。

```sql
CREATE TABLE cat_tags (
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (cat_id, tag_id)
);

-- 索引
CREATE INDEX idx_cat_tags_cat_id ON cat_tags(cat_id);
CREATE INDEX idx_cat_tags_tag_id ON cat_tags(tag_id);
CREATE INDEX idx_cat_tags_created_at ON cat_tags(created_at DESC);
```

#### 字段说明

| 字段         | 类型        | 约束                                   | 说明     |
| ------------ | ----------- | -------------------------------------- | -------- |
| `cat_id`     | UUID        | NOT NULL, REFERENCES cats, PRIMARY KEY | 猫咪 ID  |
| `tag_id`     | UUID        | NOT NULL, PRIMARY KEY                  | 标签 ID  |
| `added_by`   | UUID        | REFERENCES users                       | 添加者   |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()                | 添加时间 |

---

### 3.8 cat_likes（猫咪点赞记录表）

点赞表记录用户对猫咪的点赞，支持取消点赞。

```sql
CREATE TABLE cat_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, cat_id)  -- 同一用户对同一猫只能点赞一次
);

-- 索引
CREATE INDEX idx_cat_likes_user_id ON cat_likes(user_id);
CREATE INDEX idx_cat_likes_cat_id ON cat_likes(cat_id);
CREATE INDEX idx_cat_likes_created_at ON cat_likes(created_at DESC);
```

#### 字段说明

| 字段         | 类型        | 约束                       | 说明         |
| ------------ | ----------- | -------------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY                | 点赞唯一标识 |
| `user_id`    | UUID        | NOT NULL, REFERENCES users | 点赞用户     |
| `cat_id`     | UUID        | NOT NULL, REFERENCES cats  | 被点赞的猫咪 |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()    | 点赞时间     |

---

### 3.9 comment_likes（评论点赞记录表）

评论点赞表记录用户对评论的点赞，支持取消点赞。

```sql
CREATE TABLE comment_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, comment_id)  -- 同一用户对同一评论只能点赞一次
);

-- 索引
CREATE INDEX idx_comment_likes_user_id ON comment_likes(user_id);
CREATE INDEX idx_comment_likes_comment_id ON comment_likes(comment_id);
CREATE INDEX idx_comment_likes_created_at ON comment_likes(created_at DESC);
```

#### 字段说明

| 字段         | 类型        | 约束                          | 说明         |
| ------------ | ----------- | ----------------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY                   | 点赞唯一标识 |
| `user_id`    | UUID        | NOT NULL, REFERENCES users    | 点赞用户     |
| `comment_id` | UUID        | NOT NULL, REFERENCES comments | 被点赞的评论 |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()       | 点赞时间     |

---

### 3.10 comments（评论表）

评论表记录用户对猫咪的评论，支持楼中楼回复。

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_comments_cat_id ON comments(cat_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);

-- 更新时间触发器
CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

#### 字段说明

| 字段         | 类型        | 约束                       | 说明                 |
| ------------ | ----------- | -------------------------- | -------------------- |
| `id`         | UUID        | PRIMARY KEY                | 评论唯一标识         |
| `cat_id`     | UUID        | NOT NULL, REFERENCES cats  | 关联猫咪             |
| `user_id`    | UUID        | NOT NULL, REFERENCES users | 评论用户             |
| `content`    | TEXT        | NOT NULL                   | 评论内容             |
| `parent_id`  | UUID        | REFERENCES comments        | 父评论（楼中楼回复） |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()    | 评论时间             |
| `updated_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()    | 更新时间             |

---

### 3.11 checkins（打卡记录表）

打卡表记录用户每次打卡的信息。

```sql
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  image_url TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_checkins_cat_id ON checkins(cat_id);
CREATE INDEX idx_checkins_user_id ON checkins(user_id);
CREATE INDEX idx_checkins_created_at ON checkins(created_at DESC);
CREATE INDEX idx_checkins_location ON checkins USING GIST (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326));
```

#### 字段说明

| 字段         | 类型          | 约束                       | 说明         |
| ------------ | ------------- | -------------------------- | ------------ |
| `id`         | UUID          | PRIMARY KEY                | 打卡唯一标识 |
| `cat_id`     | UUID          | NOT NULL, REFERENCES cats  | 关联猫咪     |
| `user_id`    | UUID          | NOT NULL, REFERENCES users | 打卡用户     |
| `latitude`   | DECIMAL(10,7) | NOT NULL                   | 打卡位置纬度 |
| `longitude`  | DECIMAL(10,7) | NOT NULL                   | 打卡位置经度 |
| `image_url`  | TEXT          | -                          | 打卡照片     |
| `note`       | TEXT          | -                          | 打卡备注     |
| `created_at` | TIMESTAMPTZ   | NOT NULL, DEFAULT NOW()    | 打卡时间     |

---

### 3.11 reservations（预约记录表）

预约表记录用户的预约信息，支持多预约人。

```sql
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  note TEXT, -- 预约说明
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT one_approved_per_cat UNIQUE (cat_id, status) WHERE status = 'approved'
);

-- 索引
CREATE INDEX idx_reservations_cat_id ON reservations(cat_id);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_created_at ON reservations(created_at DESC);
```

#### 字段说明

| 字段          | 类型        | 约束                        | 说明                       |
| ------------- | ----------- | --------------------------- | -------------------------- |
| `id`          | UUID        | PRIMARY KEY                 | 预约唯一标识               |
| `cat_id`      | UUID        | NOT NULL, REFERENCES cats   | 关联猫咪                   |
| `user_id`     | UUID        | NOT NULL, REFERENCES users  | 预约用户                   |
| `status`      | TEXT        | NOT NULL, DEFAULT 'pending' | 预约状态                   |
| `note`        | TEXT        | -                           | 预约说明                   |
| `approved_by` | UUID        | REFERENCES users            | 审核者（管理员或猫咪主人） |
| `approved_at` | TIMESTAMPTZ | -                           | 审核时间                   |
| `created_at`  | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()     | 创建时间                   |
| `updated_at`  | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()     | 更新时间                   |

#### 状态说明

| 状态        | 说明                   |
| ----------- | ---------------------- |
| `pending`   | 待审核                 |
| `approved`  | 已通过（获得领养资格） |
| `rejected`  | 已拒绝                 |
| `completed` | 已完成（猫咪被带走）   |

---

### 3.13 follows（关注表）

关注表记录用户关注的猫咪。

```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, cat_id) -- 同一用户只能关注同一只猫一次
);

-- 索引
CREATE INDEX idx_follows_user_id ON follows(user_id);
CREATE INDEX idx_follows_cat_id ON follows(cat_id);
CREATE INDEX idx_follows_created_at ON follows(created_at DESC);
```

#### 字段说明

| 字段         | 类型        | 约束                                            | 说明         |
| ------------ | ----------- | ----------------------------------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY                                     | 关注唯一标识 |
| `user_id`    | UUID        | NOT NULL, REFERENCES users, UNIQUE(with cat_id) | 用户 ID      |
| `cat_id`     | UUID        | NOT NULL, REFERENCES cats, UNIQUE(with user_id) | 猫咪 ID      |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()                         | 关注时间     |

---

### 3.14 notifications（通知表）

通知表存储用户的通知消息，支持可扩展类型。

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'cat_updated',      -- 关注的猫被修改
    'cat_checkin',      -- 关注的猫有新打卡
    'reservation_approved', -- 预约被通过
    'reservation_rejected', -- 预约被拒绝
    'admin_message'     -- 管理员消息
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB, -- 额外数据，如 { cat_id: "xxx" }
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
```

#### 字段说明

| 字段         | 类型        | 约束                       | 说明         |
| ------------ | ----------- | -------------------------- | ------------ |
| `id`         | UUID        | PRIMARY KEY                | 通知唯一标识 |
| `user_id`    | UUID        | NOT NULL, REFERENCES users | 接收用户     |
| `type`       | TEXT        | NOT NULL, CHECK            | 通知类型     |
| `title`      | TEXT        | NOT NULL                   | 通知标题     |
| `message`    | TEXT        | NOT NULL                   | 通知内容     |
| `data`       | JSONB       | -                          | 额外数据     |
| `is_read`    | BOOLEAN     | NOT NULL, DEFAULT FALSE    | 是否已读     |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()    | 创建时间     |

#### 通知类型说明

| 类型                   | 说明       | 触发场景              |
| ---------------------- | ---------- | --------------------- |
| `cat_updated`          | 猫咪被修改 | 关注的猫有编辑        |
| `cat_checkin`          | 猫咪新打卡 | 关注的猫有新打卡      |
| `reservation_approved` | 预约通过   | 预约状态变为 approved |
| `reservation_rejected` | 预约拒绝   | 预约状态变为 rejected |
| `admin_message`        | 管理员消息 | 管理员发送通知        |

---

## 四、Supabase Storage 配置

### 4.1 Bucket 定义

```sql
-- 猫咪图片 Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('cat-images', 'cat-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 用户头像 Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', FALSE)
ON CONFLICT (id) DO NOTHING;

-- 打卡照片 Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('checkin-images', 'checkin-images', TRUE)
ON CONFLICT (id) DO NOTHING;
```

### 4.2 Bucket 说明

| Bucket 名称      | 用途     | 访问权限 | 说明           |
| ---------------- | -------- | -------- | -------------- |
| `cat-images`     | 猫咪主图 | Public   | 任何人都可查看 |
| `avatars`        | 用户头像 | Private  | 需登录才能访问 |
| `checkin-images` | 打卡照片 | Public   | 任何人都可查看 |

### 4.3 Storage 策略

```sql
-- 猫咪图片：任何人都可读取
CREATE POLICY "Public access for cat images" ON storage.objects
  FOR SELECT USING ( bucket_id = 'cat-images' );

-- 猫咪图片：已登录用户可上传
CREATE POLICY "Auth upload for cat images" ON storage.objects
  FOR INSERT WITH CHECK ( bucket_id = 'cat-images' AND auth.role() = 'authenticated' );

-- 猫咪图片：图片所有者可更新/删除
CREATE POLICY "Owner update cat images" ON storage.objects
  FOR UPDATE USING ( bucket_id = 'cat-images' AND storage.foldername(name) = auth.uid()::text );

-- 头像：只能读取自己的
CREATE POLICY "User read own avatar" ON storage.objects
  FOR SELECT USING ( bucket_id = 'avatars' AND storage.foldername(name) = auth.uid()::text );

-- 头像：只能上传/更新自己的
CREATE POLICY "User upload own avatar" ON storage.objects
  FOR ALL USING ( bucket_id = 'avatars' AND storage.foldername(name) = auth.uid()::text );
```

---

## 五、Row Level Security (RLS) 策略

### 5.1 启用 RLS

```sql
-- 为所有表启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
```

### 5.2 RLS 策略定义

```sql
-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- universities: 只有管理员可以管理大学
CREATE POLICY "Admins manage universities" ON universities FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- campuses: 只有管理员可以管理校区
CREATE POLICY "Admins manage campuses" ON campuses FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- users: 用户只能读取自己和管理员的全部数据
CREATE POLICY "Users can read all" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all" ON users FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- cats: 所有人都可读取（根据产品需求）
CREATE POLICY "Public read cats" ON cats FOR SELECT USING (true);
CREATE POLICY "Auth create cats" ON cats FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update cats" ON cats FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Admins manage cats" ON cats FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- cat_images: 所有人可读取已批准的图片
CREATE POLICY "Read approved images" ON cat_images FOR SELECT USING (status = 'approved' OR uploaded_by = auth.uid());
CREATE POLICY "Auth upload images" ON cat_images FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update own images" ON cat_images FOR UPDATE USING (uploaded_by = auth.uid());
CREATE POLICY "Admins manage images" ON cat_images FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- checkins: 用户只能读取公共数据
CREATE POLICY "Public read checkins" ON checkins FOR SELECT USING (true);
CREATE POLICY "Auth create checkins" ON checkins FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update own checkins" ON checkins FOR UPDATE USING (user_id = auth.uid());

-- reservations: 只能读取自己的预约
CREATE POLICY "Read own reservations" ON reservations FOR SELECT USING (user_id = auth.uid() OR cat_id IN (
  SELECT id FROM cats WHERE created_by = auth.uid()
));
CREATE POLICY "Auth create reservations" ON reservations FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admins manage reservations" ON reservations FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE)
);

-- follows: 只能管理自己的关注
CREATE POLICY "Read own follows" ON follows FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Auth manage follows" ON follows FOR ALL USING (user_id = auth.uid());

-- cat_likes: 只能管理自己的点赞
CREATE POLICY "Read own cat_likes" ON cat_likes FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Auth manage cat_likes" ON cat_likes FOR ALL USING (user_id = auth.uid());

-- comment_likes: 只能管理自己的评论点赞
CREATE POLICY "Read own comment_likes" ON comment_likes FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Auth manage comment_likes" ON comment_likes FOR ALL USING (user_id = auth.uid());

-- comments: 公开读取，自己的评论可管理
CREATE POLICY "Public read comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Auth create comments" ON comments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth manage own comments" ON comments FOR ALL USING (user_id = auth.uid());

-- notifications: 只能读取自己的通知
CREATE POLICY "Read own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());
```

#### 5.2.1 多大学数据隔离说明

当前 RLS 设计基于以下原则：

| 表              | 访问控制    | 说明                   |
| --------------- | ----------- | ---------------------- |
| `universities`  | 仅管理员    | 大学信息管理           |
| `campuses`      | 仅管理员    | 校区信息管理           |
| `users`         | 用户可读    | 用户选择大学后可见     |
| `cats`          | 公开读取    | 产品需求决定公开浏览   |
| `cat_images`    | 公开+上传者 | 已批准图片公开         |
| `likes`         | 用户自身    | 只能看/管自己的点赞    |
| `comments`      | 公开读取    | 评论公开，自己的可管理 |
| `checkins`      | 公开读取    | 打卡记录公开           |
| `reservations`  | 关联用户    | 预约者 + 猫咪创建者    |
| `follows`       | 用户自身    | 只能看自己的关注       |
| `notifications` | 用户自身    | 只能看自己的通知       |

**未来扩展方向**：如需严格按大学隔离数据，可添加 `university_id` 到 `cats` 等表，并更新 RLS 策略为：

```sql
CREATE POLICY "User read own university cats" ON cats FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users u
    JOIN campuses c ON c.id = cats.campus_id
    WHERE u.id = auth.uid() AND u.university_id = c.university_id
  )
);
```

---

## 六、触发器与函数

### 6.1 更新时间触发器

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 6.2 版本历史触发器

```sql
CREATE OR REPLACE FUNCTION record_cat_version()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    INSERT INTO cat_versions (cat_id, data, edited_by, edit_summary)
    VALUES (
      NEW.id,
      to_jsonb(NEW),
      auth.uid(),
      CASE
        WHEN NEW.name <> OLD.name THEN '更新名称'
        WHEN NEW.status <> OLD.name THEN '更新状态'
        WHEN NEW.description <> OLD.description THEN '更新描述'
        ELSE '其他更新'
      END
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER record_cat_version_trigger
  AFTER UPDATE ON cats
  FOR EACH ROW
  EXECUTE FUNCTION record_cat_version();
```

### 6.3 通知触发器

```sql
CREATE OR REPLACE FUNCTION notify_on_reservation_change()
RETURNS TRIGGER AS $$
DECLARE
  cat_owner UUID;
  notification_type TEXT;
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.status IN ('approved', 'rejected') THEN
    -- 获取猫咪创建者
    SELECT created_by INTO cat_owner FROM cats WHERE id = NEW.cat_id;

    IF NEW.status = 'approved' THEN
      notification_type := 'reservation_approved';
      notification_title := '预约已通过';
      notification_message := '您的预约已被通过，猫咪即将与您相遇！';
    ELSE
      notification_type := 'reservation_rejected';
      notification_title := '预约未通过';
      notification_message := '很抱歉，您的预约未能通过。';
    END IF;

    INSERT INTO notifications (user_id, type, title, message, data)
    VALUES (
      NEW.user_id,
      notification_type,
      notification_title,
      notification_message,
      jsonb_build_object('cat_id', NEW.cat_id, 'reservation_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reservation_notification_trigger
  AFTER INSERT OR UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION notify_on_reservation_change();
```

---

## 七、完整 SQL 脚本

```sql
-- =====================================================
-- Mewiki Database Schema
-- Version: 1.4.0 (多大学 + 点赞评论 + 评论点赞 + 注册校区选择)
-- Created: 2026-01-18
-- Updated: 2026-01-20
-- =====================================================

-- 1. 启用扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. 版本历史触发器函数
CREATE OR REPLACE FUNCTION record_cat_version()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    INSERT INTO cat_versions (cat_id, data, edited_by, edit_summary)
    VALUES (
      NEW.id,
      to_jsonb(NEW),
      auth.uid(),
      'Updated cat record'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. 通知触发器函数
CREATE OR REPLACE FUNCTION notify_on_reservation_change()
RETURNS TRIGGER AS $$
DECLARE
  cat_owner UUID;
BEGIN
  IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.status IN ('approved', 'rejected') THEN
    SELECT created_by INTO cat_owner FROM cats WHERE id = NEW.cat_id;
    INSERT INTO notifications (user_id, type, title, message, data)
    VALUES (
      NEW.user_id,
      CASE WHEN NEW.status = 'approved' THEN 'reservation_approved' ELSE 'reservation_rejected' END,
      CASE WHEN NEW.status = 'approved' THEN '预约已通过' ELSE '预约未通过' END,
      CASE WHEN NEW.status = 'approved' THEN '您的预约已被通过' ELSE '很抱歉，您的预约未能通过' END,
      jsonb_build_object('cat_id', NEW.cat_id, 'reservation_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 5. 创建表
-- =====================================================

-- universities
CREATE TABLE universities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- campuses
CREATE TABLE campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  boundary JSONB,
  center_latitude DECIMAL(10, 7),
  center_longitude DECIMAL(10, 7),
  radius_meters INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cats
CREATE TABLE cats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('campus', 'reserved', 'graduated', 'deceased')),
  campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
  location_name TEXT,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  description TEXT,
  last_active_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cat_versions
CREATE TABLE cat_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  edited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  edit_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cat_images
CREATE TABLE cat_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ
);

-- tags
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#6B7280',
  icon TEXT,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cat_tags
CREATE TABLE cat_tags (
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (cat_id, tag_id)
);

-- cat_likes
CREATE TABLE cat_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, cat_id)
);

-- comment_likes
CREATE TABLE comment_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, comment_id)
);

-- comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- checkins
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  image_url TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- reservations
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  note TEXT,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- follows
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, cat_id)
);

-- notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('cat_updated', 'cat_checkin', 'reservation_approved', 'reservation_rejected', 'admin_message')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 6. 创建索引
-- =====================================================

CREATE INDEX idx_universities_name ON universities(name);
CREATE INDEX idx_universities_is_active ON universities(is_active);
CREATE INDEX idx_users_university_id ON users(university_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_campuses_university_id ON campuses(university_id);
CREATE INDEX idx_campuses_name ON campuses(name);
CREATE INDEX idx_cats_status ON cats(status);
CREATE INDEX idx_cats_campus_id ON cats(campus_id);
CREATE INDEX idx_cats_created_by ON cats(created_by);
CREATE INDEX idx_cats_created_at ON cats(created_at DESC);
CREATE INDEX idx_cat_versions_cat_id ON cat_versions(cat_id);
CREATE INDEX idx_cat_images_cat_id ON cat_images(cat_id);
CREATE INDEX idx_cat_images_status ON cat_images(status);
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_cat_tags_cat_id ON cat_tags(cat_id);
CREATE INDEX idx_cat_tags_tag_id ON cat_tags(tag_id);
CREATE INDEX idx_cat_likes_user_id ON cat_likes(user_id);
CREATE INDEX idx_cat_likes_cat_id ON cat_likes(cat_id);
CREATE INDEX idx_cat_likes_created_at ON cat_likes(created_at DESC);
CREATE INDEX idx_comment_likes_user_id ON comment_likes(user_id);
CREATE INDEX idx_comment_likes_comment_id ON comment_likes(comment_id);
CREATE INDEX idx_comment_likes_created_at ON comment_likes(created_at DESC);
CREATE INDEX idx_comments_cat_id ON comments(cat_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);
CREATE INDEX idx_checkins_cat_id ON checkins(cat_id);
CREATE INDEX idx_checkins_user_id ON checkins(user_id);
CREATE INDEX idx_checkins_created_at ON checkins(created_at DESC);
CREATE INDEX idx_reservations_cat_id ON reservations(cat_id);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_follows_user_id ON follows(user_id);
CREATE INDEX idx_follows_cat_id ON follows(cat_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- =====================================================
-- 7. 创建更新时间触发器
-- =====================================================

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_cats_updated_at BEFORE UPDATE ON cats
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 版本历史触发器
CREATE TRIGGER record_cat_version_trigger AFTER UPDATE ON cats
  FOR EACH ROW EXECUTE FUNCTION record_cat_version();

-- 通知触发器
CREATE TRIGGER reservation_notification_trigger AFTER INSERT OR UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION notify_on_reservation_change();

-- =====================================================
-- 8. 初始数据
-- =====================================================

-- 默认大学
INSERT INTO universities (name)
VALUES ('我的大学')
ON CONFLICT (name) DO NOTHING;

-- 默认管理员（关联默认大学）
INSERT INTO users (university_id, email, name, is_admin)
SELECT id, 'admin@mewiki.app', '系统管理员', TRUE
FROM universities
LIMIT 1
ON CONFLICT (email) DO NOTHING;

-- 默认校区（关联默认大学）
INSERT INTO campuses (university_id, name, center_latitude, center_longitude, radius_meters)
SELECT id, '主校区', 23.0000000, 113.0000000, 2000
FROM universities
LIMIT 1
ON CONFLICT DO NOTHING;

-- 系统标签
INSERT INTO tags (name, color, is_system) VALUES
  ('亲人', '#22C55E', TRUE),
  ('高冷', '#6B7280', TRUE),
  ('橘猫', '#F59E0B', TRUE),
  ('奶牛', '#2D3436', TRUE),
  ('狸花', '#EAB308', TRUE),
  ('白猫', '#F3F4F6', TRUE),
  ('玳瑁', '#8B5CF6', TRUE),
  ('三花', '#EC4899', TRUE)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- 9. RLS 策略（根据实际情况调整）
-- =====================================================

ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 具体策略见本文档第五节
```

---

## 八、参考与维护

### 8.1 相关文档

- `docs/产品文档.md` - 产品需求定义
- `docs/发现页实现方案.md` - 发现页技术方案

### 8.2 数据库版本管理

建议使用 Supabase CLI 或 pg_dump 进行数据库迁移管理：

```bash
# 导出当前数据库
supabase db dump > migration_001.sql

# 应用迁移
supabase db reset
```

### 8.3 备份策略

- Supabase 自动每日备份
- 重要操作前手动备份
- 定期测试恢复流程

---

**文档维护者：** Claude (AI Assistant)  
**最后更新：** 2026-01-18
