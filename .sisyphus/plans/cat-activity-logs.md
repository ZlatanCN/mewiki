# 猫咪审计日志功能实施计划

> **项目**: Mewiki - 猫咪百科社区应用  
> **功能**: 猫咪审计日志（Audit Log）  
> **创建时间**: 2026-02-11  
> **预计工期**: 2-3 小时

---

## 📋 项目概览

| 项目         | 内容                                                            |
| ------------ | --------------------------------------------------------------- |
| **功能名称** | 猫咪审计日志（Audit Log）                                       |
| **目标**     | 在猫咪详情页添加右滑手势进入日志页，显示社区操作历史            |
| **技术方案** | react-native-gesture-handler + 新页面 + Supabase RPC            |
| **依赖状态** | 全部已安装（gesture-handler, reanimated, flash-list, date-fns） |

---

## 🎯 需求确认

### 手势导航

- ✅ 在猫咪详情页（/cat/[id]）右滑（>80px）进入日志页
- ✅ 在日志页左滑（<-80px）返回详情页
- ✅ 手势区域：图片下方的 ScrollView 内容区（避开图片轮播）
- ✅ 不需要视觉提示

### 日志页面

- ✅ 路径: /cat/[id]/audit-logs（新页面）
- ✅ 显示这只猫的**共享信息变更历史**：编辑信息、添加/删除标签
- ❌ **不显示**：点赞、评论（用户个人行为，不属于猫咪信息变更）
- ✅ **编辑操作显示具体字段**：名字、位置、描述、状态、品种、性别、绝育状态
- ✅ 按时间倒序排列
- ✅ 使用 FlashList 实现无限滚动

### 数据来源

- ✅ 新建表：cat_audit_logs（记录猫咪信息变更）
- ✅ 复用现有触发器：cats 表 update、cat_tags 表 insert/delete
- ✅ 不需要记录：cat_likes、comments（用户个人行为）

### 类型处理

- ✅ **不定义任何类型**，让 TypeScript 自动推导
- ✅ 类型由 Supabase 自动生成到 `database.types.ts`

---

## 🗂️ 文件结构

```
app/cat/
├── [id].tsx                   # [修改] 添加滑动手势
├── add.tsx
└── [id]/
    └── audit-logs.tsx         # [新建] 日志页面

components/cat/
├── audit-log-item.tsx         # [新建] 日志列表项组件
└── ...                        # 现有组件

constants/
├── audit-log.ts               # [新建] 配置（图标、颜色、标签映射）
└── theme.ts                   # [修改] 添加 AUDIT_LOG_THEME

hooks/
├── audit/                     # [新建目录]
│   ├── use-cat-audit-logs.ts  # [新建] 日志数据 Hook
│   └── index.ts               # [新建] 导出
├── cat/                       # [现有]
└── ...

services/
├── audit-logs.ts              # [新建] API 服务
└── cats.ts                    # [现有]

supabase/sqls/
├── audit-logs.sql             # [新建] RPC 函数
└── ...
```

**注意**：不新建任何 types 文件，不使用 any

---

## ✅ 任务清单

### Phase 0: 审计日志主题（10分钟）

#### TODO 0.1: 在 theme.ts 中添加审计日志主题

**文件**: `constants/theme.ts`（修改）
**状态**: pending
**优先级**: high
**依赖**: 无

**修改内容**:

在 `INDEX_THEME` 定义之前添加：

```typescript
// --- 页面主题 ---
const AUDIT_LOG_PAGE_THEME = {
  light: {
    background: "#FFF8F3",
    text: "#1A2B48",
    subtitle: "#636E72",
    emptyText: "#999999",
  },
  dark: {
    background: "#121C2E",
    text: "#F2F4F7",
    subtitle: "#A0A0A0",
    emptyText: "#666666",
  },
} as const;

// --- 列表项主题 ---
const AUDIT_LOG_ITEM_THEME = {
  light: {
    itemBackground: "#ffffff",
    border: "#F1E1D5",
    timestamp: "#999999",
    userName: "#1A2B48",
    // 操作类型颜色
    createColor: "#34C759", // 绿色-添加
    updateColor: "#5856D6", // 紫色-更新
    deleteColor: "#FF3B30", // 红色-删除
    defaultColor: "#999999",
  },
  dark: {
    itemBackground: "#1A2B48",
    border: "#2D3E5E",
    timestamp: "#666666",
    userName: "#F2F4F7",
    // 操作类型颜色
    createColor: "#34C759", // 绿色-添加
    updateColor: "#AF52DE", // 紫色-更新
    deleteColor: "#FF453A", // 红色-删除
    defaultColor: "#666666",
  },
} as const;
```

在文件底部的 `export` 语句中添加两个 theme：

```typescript
export {
  // ... 其他 exports ...
  AUDIT_LOG_PAGE_THEME,
  AUDIT_LOG_ITEM_THEME,
  INDEX_THEME,
};
```

**验收标准**:

- [ ] 在 `constants/theme.ts` 中添加 AUDIT_LOG_PAGE_THEME 定义
- [ ] 在 `constants/theme.ts` 中添加 AUDIT_LOG_ITEM_THEME 定义
- [ ] 包含 light 和 dark 两种模式
- [ ] 页面主题和列表项主题分开定义
- [ ] 操作类型颜色（create/update/delete）定义在 ITEM_THEME
- [ ] 在 export 语句中添加两个 theme
- [ ] 使用 `as const` 确保类型安全

---

### Phase 1: 配置常量（15分钟）

#### TODO 1.1: 创建配置常量

**文件**: `constants/audit-log.ts`
**状态**: pending
**优先级**: high
**依赖**: 无

**实现代码**:

```typescript
import { Ionicons } from "@expo/vector-icons";

// --- 1. 字段配置 ---

type AuditField =
  | "name"
  | "location"
  | "description"
  | "status"
  | "breed"
  | "gender"
  | "neutered"
  | "tag";

type AuditAction = "create" | "update" | "delete";

type AuditConfigItem = {
  label: string; // 显示标签
  colorKey: string; // 供 theme 映射颜色
};

const FIELDS: Record<AuditField, AuditConfigItem> = {
  name: { label: "名字", colorKey: "name" },
  location: { label: "位置", colorKey: "location" },
  description: { label: "描述", colorKey: "description" },
  status: { label: "状态", colorKey: "status" },
  breed: { label: "品种", colorKey: "breed" },
  gender: { label: "性别", colorKey: "gender" },
  neutered: { label: "绝育状态", colorKey: "neutered" },
  tag: { label: "标签", colorKey: "tag" },
};

// --- 2. 操作配置 ---

const ACTIONS: Record<AuditAction, AuditConfigItem> = {
  create: { label: "添加了", colorKey: "create" },
  update: { label: "修改了", colorKey: "update" },
  delete: { label: "移除了", colorKey: "delete" },
};

// --- 3. 图标配置 ---

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  name: "create",
  location: "location",
  description: "document-text",
  status: "flag",
  breed: "paw",
  gender: "male-female",
  neutered: "medical",
  tag: "pricetag",
  tagDelete: "pricetag-outline",
};

// --- 4. 汇总配置 ---

const AUDIT_LOG_CONFIG = {
  fields: FIELDS,
  actions: ACTIONS,
  icons: ICONS,
};

// --- 5. 统一导出 ---

export { AUDIT_LOG_CONFIG, AuditField, AuditAction };
```

**验收标准**:

- [ ] 创建 `constants/audit-log.ts` 文件
- [ ] 包含 `AUDIT_LOG_CONFIG` 配置对象
- [ ] 包含 `AuditField` 和 `AuditAction` 类型定义
- [ ] 字段和操作的 `label` 和 `colorKey` 定义正确

---

### Phase 2: 数据库层（用户自行完成）

#### TODO 2.1: 创建数据库表和 RPC 函数

**状态**: completed_by_user
**优先级**: high
**说明**: 复制下面的 SQL 到 Supabase Dashboard SQL Editor 执行

**完整 SQL 代码**:

```sql
-- ============================================
-- 1. 创建 enum 类型
-- ============================================

-- 操作类型
DROP TYPE IF EXISTS audit_action CASCADE;
CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete');

-- 字段类型（跟前端配置保持一致）
DROP TYPE IF EXISTS audit_field CASCADE;
CREATE TYPE audit_field AS ENUM (
  'name',        -- 名字
  'location',    -- 位置
  'description', -- 描述
  'status',      -- 状态
  'breed',       -- 品种
  'gender',      -- 性别
  'neutered',    -- 绝育状态
  'tag'          -- 标签
);

-- ============================================
-- 2. 创建审计日志表
-- ============================================

CREATE TABLE IF NOT EXISTS cat_audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cat_id UUID REFERENCES cats(id) NOT NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  action audit_action NOT NULL,
  field audit_field NOT NULL,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_cat_audit_logs_cat_id ON cat_audit_logs(cat_id);
CREATE INDEX IF NOT EXISTS idx_cat_audit_logs_created_at ON cat_audit_logs(created_at DESC);

-- 注释
COMMENT ON TABLE cat_audit_logs IS '猫咪操作审计日志';
COMMENT ON COLUMN cat_audit_logs.action IS '操作类型: create(创建), update(更新), delete(删除)';
COMMENT ON COLUMN cat_audit_logs.field IS '操作字段: name, location, description, status, breed, gender, neutered, tag';

-- ============================================
-- 3. RPC 函数获取日志
-- ============================================

CREATE OR REPLACE FUNCTION get_cat_audit_logs(
  p_cat_id UUID,
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id TEXT,
  action TEXT,
  field TEXT,
  old_value TEXT,
  new_value TEXT,
  timestamp TIMESTAMPTZ,
  user_id UUID,
  user_name TEXT,
  user_avatar TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    'audit_' || cal.id::TEXT AS id,
    cal.action::TEXT AS action,
    cal.field::TEXT AS field,
    cal.old_value::TEXT AS old_value,
    cal.new_value::TEXT AS new_value,
    cal.created_at AS timestamp,
    cal.user_id,
    u.name AS user_name,
    u.avatar_url AS user_avatar
  FROM cat_audit_logs cal
  JOIN users u ON cal.user_id = u.id
  WHERE cal.cat_id = p_cat_id
  ORDER BY cal.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 4. 触发器：记录猫咪创建
-- ============================================

CREATE OR REPLACE FUNCTION log_cat_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  v_user_id := COALESCE(NEW.created_by, auth.uid());

  -- 名字
  IF NEW.name IS NOT NULL THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
    VALUES (NEW.id, v_user_id, 'create', 'name', NEW.name);
  END IF;

  -- 位置
  IF NEW.location_name IS NOT NULL THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
    VALUES (NEW.id, v_user_id, 'create', 'location', NEW.location_name);
  END IF;

  -- 描述
  IF NEW.description IS NOT NULL THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
    VALUES (NEW.id, v_user_id, 'create', 'description', NEW.description);
  END IF;

  -- 状态
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
  VALUES (NEW.id, v_user_id, 'create', 'status', NEW.status::TEXT);

  -- 品种
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
  VALUES (NEW.id, v_user_id, 'create', 'breed', NEW.breed::TEXT);

  -- 性别
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
  VALUES (NEW.id, v_user_id, 'create', 'gender', NEW.gender::TEXT);

  -- 绝育状态
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
  VALUES (NEW.id, v_user_id, 'create', 'neutered', NEW.is_neutered::TEXT);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_cat_insert ON cats;
CREATE TRIGGER trg_cat_insert
  AFTER INSERT ON cats
  FOR EACH ROW
  EXECUTE FUNCTION log_cat_insert();

-- ============================================
-- 5. 触发器：记录 cats 表更新
-- ============================================

CREATE OR REPLACE FUNCTION log_cat_update()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();

  -- 名字
  IF OLD.name IS DISTINCT FROM NEW.name THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'name', OLD.name, NEW.name);
  END IF;

  -- 位置
  IF OLD.location_name IS DISTINCT FROM NEW.location_name THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'location', OLD.location_name, NEW.location_name);
  END IF;

  -- 描述
  IF OLD.description IS DISTINCT FROM NEW.description THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'description', OLD.description, NEW.description);
  END IF;

  -- 状态
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'status', OLD.status::TEXT, NEW.status::TEXT);
  END IF;

  -- 品种
  IF OLD.breed IS DISTINCT FROM NEW.breed THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'breed', OLD.breed::TEXT, NEW.breed::TEXT);
  END IF;

  -- 性别
  IF OLD.gender IS DISTINCT FROM NEW.gender THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'gender', OLD.gender::TEXT, NEW.gender::TEXT);
  END IF;

  -- 绝育状态
  IF OLD.is_neutered IS DISTINCT FROM NEW.is_neutered THEN
    INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value, new_value)
    VALUES (NEW.id, v_user_id, 'update', 'neutered', OLD.is_neutered::TEXT, NEW.is_neutered::TEXT);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_cat_update ON cats;
CREATE TRIGGER trg_cat_update
  AFTER UPDATE ON cats
  FOR EACH ROW
  EXECUTE FUNCTION log_cat_update();

-- ============================================
-- 6. 触发器：记录添加标签
-- ============================================

CREATE OR REPLACE FUNCTION log_cat_tag_add()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
  v_tag_name TEXT;
BEGIN
  v_user_id := auth.uid();
  SELECT name INTO v_tag_name FROM tags WHERE id = NEW.tag_id;
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, new_value)
  VALUES (NEW.cat_id, v_user_id, 'create', 'tag', v_tag_name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_cat_tag_add ON cat_tags;
CREATE TRIGGER trg_cat_tag_add
  AFTER INSERT ON cat_tags
  FOR EACH ROW
  EXECUTE FUNCTION log_cat_tag_add();

-- ============================================
-- 7. 触发器：记录删除标签
-- ============================================

CREATE OR REPLACE FUNCTION log_cat_tag_remove()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
  v_tag_name TEXT;
BEGIN
  v_user_id := auth.uid();
  SELECT name INTO v_tag_name FROM tags WHERE id = OLD.tag_id;
  INSERT INTO cat_audit_logs (cat_id, user_id, action, field, old_value)
  VALUES (OLD.cat_id, v_user_id, 'delete', 'tag', v_tag_name);
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_cat_tag_remove ON cat_tags;
CREATE TRIGGER trg_cat_tag_remove
  AFTER DELETE ON cat_tags
  FOR EACH ROW
  EXECUTE FUNCTION log_cat_tag_remove();
```

**执行步骤**:

1. 登录 Supabase Dashboard
2. 进入 SQL Editor
3. 复制上面的完整 SQL
4. 点击 "Run"

**触发器说明**:
| 操作 | 是否需要触发器 | 说明 |
|------|---------------|------|
| 创建猫咪 | ✅ 需要 | cats表insert触发器自动记录 |
| 更新猫咪信息 | ✅ 需要 | cats表update触发器自动记录 |
| 添加标签 | ✅ 需要 | cat_tags表insert触发器自动记录 |
| 删除标签 | ✅ 需要 | cat_tags表delete触发器自动记录 |
| 点赞 | ❌ 不记录 | 用户个人行为，不记录到审计日志 |
| 评论 | ❌ 不记录 | 用户个人行为，不记录到审计日志 |

**审计日志记录范围**:

- ✅ **记录**：猫咪共享信息的变更（名字、位置、描述、状态、品种、性别、绝育状态、标签）
- ❌ **不记录**：用户个人互动行为（点赞、评论）

**表字段说明**:

- `action`: 'create' | 'update' | 'delete' （操作类型）
- `field`: 'name' | 'location' | 'description' | 'status' | 'breed' | 'gender' | 'neutered' | 'tag' （操作对象）
- `old_value`: 修改前的值（update/delete 时有值）
- `new_value`: 修改后的值（create/update 时有值）

**示例数据**:
| 操作 | action | field | old_value | new_value |
|------|--------|-------|-----------|-----------|
| 创建猫咪 | create | name | null | 咪咪 |
| 创建猫咪 | create | location | null | 图书馆 |
| 创建猫咪 | create | description | null | 是一只亲人的橘猫 |
| 创建猫咪 | create | status | null | campus |
| 创建猫咪 | create | breed | null | gingerTabby |
| 创建猫咪 | create | gender | null | female |
| 创建猫咪 | create | neutered | null | false |
| 更新名字 | update | name | 咪咪 | 花花 |
| 修改位置 | update | location | 食堂 | 图书馆 |
| 修改描述 | update | description | 旧描述... | 新描述... |
| 修改状态 | update | status | campus | reserved |
| 修改品种 | update | breed | gingerTabby | pureWhite |
| 修改性别 | update | gender | unknown | female |
| 修改绝育状态 | update | neutered | false | true |
| 添加标签 | create | tag | null | 亲人 |
| 删除标签 | delete | tag | 怕生 | null |

---

### Phase 3: 服务层（15分钟）

#### TODO 3.1: 创建 API 服务

**文件**: `services/audit-logs.ts`
**状态**: pending
**优先级**: high
**依赖**: 2.1

**实现代码**:

```typescript
import { supabase } from "@/lib/supabase";

const getCatAuditLogs = async (catId, pageParam = 0) => {
  const { data, error } = await supabase.rpc("get_cat_activity_logs", {
    p_cat_id: catId,
    p_limit: 20,
    p_offset: pageParam * 20,
  });

  if (error) {
    throw error;
  }

  return (data || []).map((item) => ({
    id: item.id,
    action: item.action,
    field: item.field,
    old_value: item.old_value,
    new_value: item.new_value,
    user: {
      id: item.user_id,
      name: item.user_name,
      avatar_url: item.user_avatar,
    },
    timestamp: item.timestamp,
  }));
};

export { getCatAuditLogs };
```

**验收标准**:

- [ ] 函数正确调用 RPC
- [ ] 错误处理完善
- [ ] 数据转换正确
- [ ] 无类型注解，使用自动推导

---

### Phase 4: Hooks 层（15分钟）

#### TODO 4.1: 创建日志 Hook

**文件**: `hooks/audit/use-cat-audit-logs.ts`
**状态**: pending
**优先级**: high
**依赖**: 3.1

**实现代码**:

```typescript
import { useInfiniteQuery } from "@tanstack/react-query";
import { getCatAuditLogs } from "@/services/audit-logs";

const useCatAuditLogs = (catId) => {
  return useInfiniteQuery({
    queryKey: ["cat-audit-logs", catId],
    queryFn: ({ pageParam = 0 }) => getCatAuditLogs(catId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < 20) {
        return undefined;
      }
      return allPages.length;
    },
    staleTime: 1000 * 60 * 2, // 2分钟
  });
};

export { useCatAuditLogs };
```

#### TODO 4.2: 创建导出文件

**文件**: `hooks/audit/index.ts`
**状态**: pending
**优先级**: medium
**依赖**: 4.1

**实现代码**:

```typescript
export * from "./use-cat-audit-logs";
```

**验收标准**:

- [ ] Hook 遵循现有模式
- [ ] 正确导出
- [ ] 缓存策略合理
- [ ] 无类型注解

---

### Phase 4.5: 列表项组件（10分钟）

#### TODO 4.3: 创建 AuditLogItem 组件

**文件**: `components/cat/audit-log-item.tsx`
**状态**: pending
**优先级**: high
**依赖**: 1.1

**实现代码**:

```typescript
import { View, Text, StyleSheet } from "react-native";
import { useColorScheme } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { AUDIT_LOG_CONFIG } from "@/constants/audit-log";
import { AUDIT_LOG_ITEM_THEME } from "@/constants/theme";

const DEFAULT_AVATAR = "https://via.placeholder.com/40";

const AuditLogItem = ({ log }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = isDark ? AUDIT_LOG_ITEM_THEME.dark : AUDIT_LOG_ITEM_THEME.light;

  const fieldInfo = AUDIT_LOG_CONFIG.fields[log.field as keyof typeof AUDIT_LOG_CONFIG.fields];
  const actionInfo = AUDIT_LOG_CONFIG.actions[log.action as keyof typeof AUDIT_LOG_CONFIG.actions];

  // 生成中文描述
  const getLabel = () => {
    const { action, field, new_value, old_value } = log;

    // 标签操作
    if (field === "tag") {
      const value = action === "create" ? new_value : old_value;
      return `${actionInfo.label}标签"${value}"`;
    }

    // 绝育状态特殊处理
    if (field === "neutered") {
      const value = new_value === "true" || new_value === true ? "已绝育" : "未绝育";
      return `${actionInfo.label}${fieldInfo.label}为"${value}"`;
    }

    // 普通更新操作
    const verb = actionInfo.label;
    const fieldLabel = fieldInfo.label;
    const value = new_value || "";
    return `${verb}${fieldLabel}为"${value}"`;
  };

  // 图标
  const icon = log.field === "tag" && log.action === "delete"
    ? AUDIT_LOG_CONFIG.icons.tagDelete
    : AUDIT_LOG_CONFIG.icons[log.field];

  // 颜色（用 colorKey 查 theme）
  const colorKey = actionInfo.colorKey;
  const color = colors[`${colorKey}Color` as keyof typeof colors] || colors.userName;

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      <Image
        source={{ uri: log.user.avatar_url || DEFAULT_AVATAR }}
        style={styles.avatar}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.userName, { color: colors.userName }]}>
            {log.user.name}
          </Text>
          <Ionicons name={icon} size={14} color={color} />
          <Text style={[styles.actionLabel, { color }]}>
            {getLabel()}
          </Text>
        </View>

        <Text style={[styles.timestamp, { color: colors.timestamp }]}>
          {formatDistanceToNow(new Date(log.timestamp), {
            addSuffix: true,
            locale: zhCN,
          })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  userName: {
    fontSize: 15,
    fontWeight: "600",
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  timestamp: {
    fontSize: 12,
    marginTop: 2,
  },
});

export { AuditLogItem };
```

**验收标准**:

- [ ] 创建 `components/cat/audit-log-item.tsx`
- [ ] 组件样式独立定义
- [ ] 从 `AUDIT_LOG_CONFIG` 获取配置
- [ ] 从 `AUDIT_LOG_ITEM_THEME` 获取颜色

---

### Phase 5: 日志页面（20分钟）

#### TODO 5.1: 创建日志页面

**文件**: `app/cat/[id]/audit-logs.tsx`
**状态**: pending
**优先级**: high
**依赖**: 0.1, 4.1, 4.3

**实现代码**:

```typescript
import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, StyleSheet, useColorScheme } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useCatAuditLogs } from "@/hooks/audit";
import { AuditLogItem } from "@/components/cat/audit-log-item";
import { AUDIT_LOG_PAGE_THEME } from "@/constants/theme";

const CatAuditLogsPage = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark"
    ? AUDIT_LOG_PAGE_THEME.dark
    : AUDIT_LOG_PAGE_THEME.light;

  const { data, fetchNextPage, hasNextPage, isLoading } = useCatAuditLogs(id);
  const logs = data?.pages.flat() ?? [];

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-20, 20])
    .onEnd((event) => {
      if (event.translationX < -80 && event.velocityX < 0) {
        router.back();
      }
    });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <GestureDetector gesture={panGesture}>
        <FlashList
          data={logs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AuditLogItem log={item} />}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                  暂无操作记录
                </Text>
              </View>
            ) : null
          }
          contentContainerStyle={styles.listContent}
        />
      </GestureDetector>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
});

export default CatAuditLogsPage;
```

**验收标准**:

- [ ] 页面正确显示日志列表
- [ ] 使用 AuditLogItem 组件渲染列表项
- [ ] 左滑可以返回
- [ ] 无限滚动正常工作
- [ ] 样式符合 AUDIT_LOG_PAGE_THEME
- [ ] 无类型注解

---

### Phase 6: 详情页手势（20分钟）

#### TODO 6.1: 修改详情页添加手势

**文件**: `app/cat/[id].tsx`（修改）
**状态**: pending
**优先级**: high
**依赖**: 5.1

**修改内容**:

1. **导入添加**:

```typescript
import { Gesture, GestureDetector } from "react-native-gesture-handler";
```

2. **组件内添加手势逻辑**:

```typescript
const CatDetailPage = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  // ... 其他现有代码

  // 右滑进入日志页手势
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-20, 20])
    .onEnd((event) => {
      if (event.translationX > 80 && event.velocityX > 0) {
        router.push(`/cat/${id}/audit-logs`);
      }
    });

  // ... 其他代码
};
```

3. **修改 ScrollView 部分**:

```typescript
// 图片轮播 - 固定显示，不受手势影响
<CatImageCarousel images={cat.cover_images} />

{/* 内容区域 - 包装在手势检测器中 */}
<GestureDetector gesture={panGesture}>
  <ScrollView
    keyboardDismissMode="on-drag"
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
    // ... 其他 props
  >
    {/* 现有的 infoSection、commentsSection 等 */}
  </ScrollView>
</GestureDetector>
```

**验收标准**:

- [ ] 右滑可以进入日志页
- [ ] 不影响 ScrollView 纵向滚动
- [ ] 不影响图片轮播
- [ ] iOS 边缘返回手势正常工作

---

## 🧪 测试计划

### 功能测试

| 测试项       | 步骤         | 预期结果                              |
| ------------ | ------------ | ------------------------------------- |
| 编辑名字     | 修改猫咪名字 | 日志显示"修改了名字为'xxx'"           |
| 编辑位置     | 修改位置     | 日志显示"修改了位置为'xxx'"           |
| 编辑描述     | 修改描述     | 日志显示"修改了描述"                  |
| 编辑状态     | 修改状态     | 日志显示"修改了状态为'在校/已毕业等'" |
| 编辑品种     | 修改品种     | 日志显示"修改了品种为'橘猫/狸花猫等'" |
| 编辑性别     | 修改性别     | 日志显示"修改了性别为'男生/女生'"     |
| 编辑绝育状态 | 修改绝育状态 | 日志显示"标记为已绝育/标记为未绝育"   |
| 添加标签     | 添加标签     | 日志显示"添加了标签'xxx'"             |
| 删除标签     | 删除标签     | 日志显示"移除了标签'xxx'"             |
| 不记录点赞   | 点赞猫咪     | 日志中**不显示**点赞记录              |
| 不记录评论   | 评论猫咪     | 日志中**不显示**评论记录              |
| 右滑进入日志 | 在详情页右滑 | 导航到 /cat/[id]/audit-logs           |
| 左滑返回     | 在日志页左滑 | 返回详情页                            |

### 兼容性测试

| 平台    | 测试项       | 预期                 |
| ------- | ------------ | -------------------- |
| iOS     | 边缘返回手势 | 从左边缘右滑返回首页 |
| iOS     | 中间区域右滑 | 进入日志页           |
| Android | 返回键       | 正常返回             |

---

## 📝 实施检查清单

- [ ] Phase 0.1 审计日志主题（constants/theme.ts 添加 AUDIT_LOG_THEME）
- [x] **Phase 2 数据库层**（用户自行在 Supabase Dashboard 完成）
- [ ] Phase 1 配置常量（constants/audit-log.ts）
- [ ] Phase 3 API 服务（services/audit-logs.ts）
- [ ] Phase 4.1 Hooks（hooks/audit/use-cat-audit-logs.ts）
- [ ] Phase 4.2 导出文件（hooks/audit/index.ts）
- [ ] Phase 4.3 列表项组件（components/cat/audit-log-item.tsx）
- [ ] Phase 5 日志页面（app/cat/[id]/audit-logs.tsx）
- [ ] Phase 6 详情页手势（app/cat/[id].tsx）
- [ ] 应用能正常启动
- [ ] 编辑操作显示具体字段
- [ ] 标签操作被记录
- [ ] **不记录点赞和评论**（用户个人行为不显示）
- [ ] 手势导航正常工作

---

## 📊 任务依赖图

```
Phase 0: 主题
└── 0.1 审计日志主题 [无依赖]

Phase 1: 配置
└── 1.1 配置常量 [无依赖]

Phase 2: 数据库
└── 2.1 SQL 函数和触发器 [用户已完成]

Phase 3: 服务层
└── 3.1 API 服务 [依赖: 2.1]

Phase 4: Hooks
├── 4.1 日志 Hook [依赖: 3.1]
├── 4.2 导出文件 [依赖: 4.1]
└── 4.3 AuditLogItem 组件 [依赖: 1.1]

Phase 5: 页面
└── 5.1 日志页面 [依赖: 0.1, 4.1, 4.3]

Phase 6: 修改
└── 6.1 详情页手势 [依赖: 5.1]
```

**开始实施**: 运行 `/start-work`
