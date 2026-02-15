# 添加猫咪"足迹"审计日志 Tab（评论 ↔ 足迹）

## TL;DR

> **Quick Summary**: 在猫咪详情页 `app/cat/[id].tsx` 的评论区上方增加一个 Animated Segmented Control（"评论 / 足迹"），切换展示评论列表或审计日志（足迹）列表。评论和足迹都使用 FlashList + 分页。需修改 `get_comments_with_stats` RPC 添加 limit/offset。
>
> **Deliverables**:
>
> - `types/audit.ts`: 审计日志类型（基于 `Database.public.Functions.get_cat_audit_logs.Returns[0]`）
> - `services/cats.ts`: 新增 `getCatAuditLogs` RPC 调用
> - `hooks/cat/use-cat-audit-logs.ts`: TanStack Query Hook（按需加载，支持分页）
> - `services/comments.ts`: 新增 `getComments` 分页版本（支持 limit/offset）
> - `hooks/comment/use-comments.ts`: 改为 `useInfiniteQuery` 支持分页
> - `lib/audit-formatter.ts`: 审计字段名/值/动作中文化与文案格式化
> - `components/ui/animated-segmented-control.tsx`: 动画 Tab（Reanimated + Haptics）
> - `components/cat/audit-log-item.tsx`: 最小化足迹条目（时间轴视觉元素）
> - `components/cat/cat-comments-section.tsx`: 评论区 Section（迁移原 map + FlashList + 分页）
> - `components/cat/cat-audit-section.tsx`: 足迹区 Section（map + 空态 + 加载/分页）
> - `constants/theme.ts`: 为以上新增组件添加专属 `XXX_XXX_THEME`
> - `app/cat/[id].tsx`: 集成 + 瘦身（保留页面骨架与状态调度）
>
> **Verification**: `pnpm tsc --noEmit` 通过 + `pnpm export`（expo export）成功

---

## Context

### Original Request

在猫咪详情页增加"足迹"（审计日志）展示入口。交互：评论旁边新增"足迹"Tab，点击后评论区域切换为足迹列表。要求：

- 顶级 UI/UX + 动画体验
- 所有字段/值全中文
- 评论和足迹都使用 FlashList + 分页（需要修改 RPC 函数）

### Confirmed Constraints (Must Follow)

- **目录规范**: 不创建 `utils/`；格式化逻辑放 `lib/`
- **命名规范**: 文件名 `kebab-case`；文件内代码 `camelCase`
- **主题规范**: 所有新建 page/组件必须在 `constants/theme.ts` 增加专属 `XXX_XXX_THEME`（参考现有配色体系）
- **测试策略**: 不写单元测试；仅要求 `pnpm tsc --noEmit` 无报错 + build/export 成功

### Existing Codebase Patterns (References)

- Item 组件（小而美）: `components/cat/tag-item.tsx`, `components/comment/comment-item.tsx`, `components/ui/menu-item.tsx`
- Reanimated 动画/布局过渡: `components/comment/comment-item.tsx`（`LinearTransition`）
- FlashList 使用示例: `app/(tabs)/home.tsx`, `components/cat/cat-image-carousel.tsx`
  - **注意**: 使用 FlashList v2，不需要 `estimatedItemSize`，支持变高 item
- RPC 定义: `supabase/sqls/4_rpc_函数.sql`（`get_cat_audit_logs`）
- 类型来源: `types/database.types.ts`（`Functions.get_cat_audit_logs` + `Enums.audit_action/audit_field`）

---

## Design Decisions (Taste-Driven)

### Why `[id].tsx` may become too heavy

当前 `app/cat/[id].tsx` 已包含：图片轮播、可编辑文本/属性、标签编辑、上传图片、评论列表、评论输入框等。新增 Tab + 足迹列表后，如果继续在页面内塞入 audit 的渲染/空态/加载/分页，会把它推向"God Component"。

### Chosen compromise: "Minimal Item + Section container"

- **保留最小 Item**（符合你说的品味）：
  - `CommentItem` 已存在
  - 新增 `AuditLogItem`
- **抽出 Section**（防止页面变重，但又不做"巨型 Timeline 容器"）：
  - `CatCommentsSection`: 只负责「标题 + 列表/空态 + 将 onReply 透传」
  - `CatAuditSection`: 只负责「标题 + 列表/空态/加载 + 分页」
- 页面 `app/cat/[id].tsx` 只负责：
  - `activeTab` 状态
  - 何时显示哪个 Section
  - `CommentInput` 是否显示（切到足迹时隐藏，避免遮挡时间轴）

---

## Component & State Ownership (Single Source of Truth)

| Layer   | Component/File                   | Owns State                        | Responsibilities                                                  | Must NOT do                               |
| ------- | -------------------------------- | --------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| Page    | `app/cat/[id].tsx`               | `activeTab`, `replyingTo`, modals | 页面骨架、Tab 切换、Section 调度、隐藏/显示 CommentInput          | 不直接 map audit logs；不堆积复杂渲染逻辑 |
| Section | `cat-comments-section.tsx`       | none / UI local only              | 评论标题、空态、FlashList `CommentItem`；支持 `onEndReached` 分页 | 不包含评论输入框；不做数据拉取            |
| Section | `cat-audit-section.tsx`          | pagination local                  | 足迹标题、空态、FlashList `AuditLogItem`；按需触发 hook           | 不包含 Tab；不写格式化逻辑                |
| Item    | `audit-log-item.tsx`             | UI local only                     | 单条足迹渲染（时间轴线、图标、文案）                              | 不拉取数据；不关心分页                    |
| UI      | `animated-segmented-control.tsx` | internal animation                | Tab UI + indicator animation + haptics                            | 不绑定业务数据（只接 props）              |
| Lib     | `lib/audit-formatter.ts`         | N/A                               | 所有中文化/文案拼装                                               | 不引用 RN 组件；纯函数                    |

---

## Theming Plan (constants/theme.ts)

新增并导出以下主题常量（`{ light, dark } as const`；key 使用 `camelCase`）：

- `ANIMATED_SEGMENTED_CONTROL_THEME`
  - keys (recommended): `background`, `border`, `thumbBackground`, `text`, `textActive`, `shadow`
- `AUDIT_LOG_ITEM_THEME`
  - keys (recommended): `card`, `border`, `title`, `subtitle`, `time`, `line`, `dot`, `icon`, `iconBg`
- `CAT_COMMENTS_SECTION_THEME`
  - keys (recommended): `title`, `subtitle`, `emptyText`, `divider`
- `CAT_AUDIT_SECTION_THEME`
  - keys (recommended): `title`, `subtitle`, `emptyText`, `divider`, `loading`

配色必须参考 `constants/theme.ts` 中现有体系（肉垫粉 `#F7A8B8`、深蓝黑 `#1A2B48/#121C2E`、云白 `#F2F4F7`、边框 `#F1E1D5/#2D3E5E` 等）。

---

## Verification Strategy (No Unit Tests)

### Required Commands

```bash
pnpm tsc --noEmit
pnpm export
```

### Agent-Executed QA Scenarios (UI)

Scenario: Tab 切换不遮挡、状态正确
Tool: Playwright
Preconditions: Dev server running
Steps: 1. 打开任意猫咪详情页 `/cat/{id}` 2. 初始应看到 "评论(x)" 标题与评论列表/空态3. 点击"足迹"Tab 4. 断言：评论区不再渲染；足迹区渲染"足迹"标题与列表/空态5. 断言：底部 `CommentInput` 不可见（避免遮挡足迹时间轴）
Expected Result: 切换顺滑，无明显布局跳动

Scenario: 足迹中文化文案完整
Tool: Playwright
Preconditions: 目标猫咪存在足迹数据（至少 1 条）
Steps: 1. 切换至"足迹"Tab 2. 断言：条目内不出现英文枚举（如 `male`, `breed`, `update`）
Expected Result: 字段名/值/动作均为中文

---

## Execution Strategy (Parallel Waves)

Wave 1 (Data + Theme + Comments Pagination):

- Task 0: 评论分页支持（RPC + Service + Hook）
- Theme 常量新增（`constants/theme.ts`）
- `types/audit.ts` + `services/cats.ts:getCatAuditLogs` + `hooks/cat/use-cat-audit-logs.ts`
- `lib/audit-formatter.ts`

Wave 2 (UI Components):

- `components/ui/animated-segmented-control.tsx`
- `components/cat/audit-log-item.tsx`

Wave 3 (Sections + Page Integration):

- `components/cat/cat-comments-section.tsx`（迁移现有逻辑，使用 FlashList）
- `components/cat/cat-audit-section.tsx`（使用 FlashList，支持分页）
- `app/cat/[id].tsx` 集成 + 瘦身

---

## TODOs (Detailed)

> 所有新增文件名必须 `kebab-case`。所有新组件必须绑定自己的 `XXX_THEME`。

> **注意**: 评论列表也需要分页（与足迹一致）。需要先修改 RPC + Service + Hook。

- [x] 0. Comments Pagination: 修改评论分页支持（RPC + Service + Hook）

  **What to do**:
  - 修改 `supabase/sqls/4_rpc_函数.sql` 中的 `get_comments_with_stats` 函数，添加 `p_limit` 和 `p_offset` 参数
  - 修改 `services/comments.ts`，RPC 调用传入 `p_limit` 和 `p_offset` 参数
  - 修改 `hooks/comment/use-comments.ts`，从 `useQuery` 改为 `useInfiniteQuery`
    - queryKey: `["comments", catId]`
    - initialPageParam: `0`
    - queryFn: `({ pageParam }) => getComments(catId, { limit, offset: pageParam })`
    - getNextPageParam: `lastPage.length < limit ? undefined : allPages.length * limit`

  **RPC 修改示例**:

  ```sql
  -- 修改 get_comments_with_stats 添加分页参数
  DROP FUNCTION IF EXISTS get_comments_with_stats(UUID, UUID, INT, INT);
  CREATE OR REPLACE FUNCTION get_comments_with_stats(
      p_cat_id UUID DEFAULT NULL,
      p_root_comment_id UUID DEFAULT NULL,
      p_limit INT DEFAULT 20,
      p_offset INT DEFAULT 0
  )
  ...
  ORDER BY ...
  LIMIT p_limit OFFSET p_offset;
  ```

  **RPC 已提供完整 SQL（见上方）**，复制到 Supabase Dashboard 执行即可。

  **References**:
  - `supabase/sqls/4_rpc_函数.sql:332-384`（现有 `get_comments_with_stats`）
  - `services/comments.ts:3-13`（现有 `getComments`）
  - `hooks/comment/use-comments.ts`（现有 `useQuery`）
  - `hooks/cat/use-cat-audit-logs.ts`（计划中的 infinite query 参考）

  **Acceptance Criteria**:
  - [x] RPC 函数支持 limit/offset 参数（SQL 已提供）
  - [ ] `useComments` hook 改为 `useInfiniteQuery`
  - [ ] `CatCommentsSection` 能调用 `fetchNextPage()` 获取更多评论

- [ ] 1. Theme: 新增组件专属主题（`constants/theme.ts`）

  **What to do**:
  - 添加并导出：`ANIMATED_SEGMENTED_CONTROL_THEME` / `AUDIT_LOG_ITEM_THEME` / `CAT_COMMENTS_SECTION_THEME` / `CAT_AUDIT_SECTION_THEME`
  - 参考现有主题 key 风格（见 `COMMENT_ITEM_THEME`, `SEARCH_BAR_THEME`, `CAT_DETAIL_THEME`）
  - 保证 light/dark 下对比度足够、边框/背景层级清晰

  **Acceptance Criteria**:
  - [ ] 新增主题常量出现在 `export { ... }` 列表中
  - [ ] 新增主题 key 均为 `camelCase`

- [ ] 2. Types: 定义审计日志类型（`types/audit.ts`）

  **What to do**:
  - `type AuditLog = Database["public"]["Functions"]["get_cat_audit_logs"]["Returns"][0]`
  - `type AuditAction = Enums<"audit_action">` / `type AuditField = Enums<"audit_field">`
  - 导出这些类型供 `AuditLogItem`/formatter/hook 使用

  **References**:
  - `types/database.types.ts` → `Functions.get_cat_audit_logs.Returns` / `Enums.audit_action` / `Enums.audit_field`

- [ ] 3. Data: service + hook（按需加载 + 分页）

  **What to do**:
  - `services/cats.ts` 新增 `getCatAuditLogs({ catId, limit, offset })` 调用 `supabase.rpc("get_cat_audit_logs")`
  - 新增 `hooks/cat/use-cat-audit-logs.ts`（推荐 `useInfiniteQuery`，与未来"加载更多"对齐）
    - queryKey: `["cat", catId, "auditLogs"]`
    - initialPageParam: `0`
    - queryFn: `({ pageParam }) => getCatAuditLogs({ catId, limit, offset: pageParam })`
    - getNextPageParam:
      - 若 `lastPage.length < limit` → `undefined`
      - 否则 → `allPages.length * limit`
    - enabled: 由调用方传入（只在切到 audit tab 时 true）

  **References**:
  - `services/cats.ts:getCatById/getCats`（RPC 调用写法）
  - `hooks/cat/use-cat.ts`（TanStack Query 封装）
  - `supabase/sqls/4_rpc_函数.sql:get_cat_audit_logs`（参数与返回）

  **Acceptance Criteria**:
  - [ ] 通过 `pnpm tsc --noEmit`（类型正确）
  - [ ] hook 支持 limit/offset（为后续"加载更多"预留）
  - [ ] `CatAuditSection` 能调用 `fetchNextPage()` 并把新数据 append 到列表

- [ ] 4. Lib: 审计文案中文化（`lib/audit-formatter.ts`）

  **What to do**:
  - `formatAuditField(field)` → 中文字段名（如 `breed` → `品种`，`neutered` → `绝育状态`）
  - `formatAuditValue(field, value)` → 中文值（如 `gender: male/female/unknown`；`status`；`breed` 使用已存在枚举翻译词表）
  - `formatAuditAction(action)` → `新增/修改/删除`
  - `formatAuditSummary(log)` → 一句人类可读文案（根据 `action`/`field` 决定是否展示 old/new）
    - `create`: 不展示 `oldValue`
    - `update`: `将【字段】从【旧】改为【新】`
    - `delete`: `删除了【字段/标签】...`（按字段做合理措辞）

  **References**:
  - `types/database.types.ts:Enums.audit_field`（字段全集）
  - `constants/cat-attributes.ts:CAT_ATTRIBUTES_CONFIG`（breed/gender/status/is_neutered 的 label 映射来源）
  - `components/cat/cat-card.tsx:39-43`（如何从 `CAT_ATTRIBUTES_CONFIG` 取 label 的既有用法）

  **Acceptance Criteria**:
  - [ ] 页面渲染时不出现英文枚举值

  **Field Translation Table (必须覆盖全部 `audit_field` enum 值)**:
  | DB Field | Chinese Label | Notes |
  | -------- | ------------- | ----- |
  | `name` | 名字 | - |
  | `location` | 位置 | - |
  | `description` | 描述 | - |
  | `status` | 状态 | 复用 `CAT_ATTRIBUTES_CONFIG.status.mapping` |
  | `breed` | 品种 | 复用 `CAT_ATTRIBUTES_CONFIG.breed.mapping` |
  | `gender` | 性别 | 复用 `CAT_ATTRIBUTES_CONFIG.gender.mapping` |
  | `neutered` | 绝育状态 | 映射：`true`→"已绝育"，`false`→"未绝育" |
  | `tag` | 标签 | - |

  **Action Copy Rules (建议写死，避免 UI 文案漂移)**:
  - `create` (新建):
    - 若 `field === "tag"`: `添加了标签「{newValue}」`
    - 否则: `新增{字段名}：{newValue}`
  - `update` (修改): `将{字段名}从「{oldValue}」改为「{newValue}」`
  - `delete` (删除):
    - 若 `field === "tag"`: `删除了标签「{oldValue}」`
    - 否则: `删除了{字段名}`

  **Implementation Pattern (复用现有配置)**:

  ```typescript
  // lib/audit-formatter.ts
  import { CAT_ATTRIBUTES_CONFIG } from "@/constants/cat-attributes";

  const FIELD_LABELS: Record<string, string> = {
    name: "名字",
    location: "位置",
    description: "描述",
    status: "状态",
    breed: "品种",
    gender: "性别",
    neutered: "绝育状态",
    tag: "标签",
  };

  export function formatAuditField(field: string): string {
    return FIELD_LABELS[field] || field;
  }

  export function formatAuditValue(
    field: string,
    value: string | null,
  ): string {
    if (value === null) return "";
    // 复用现有 CAT_ATTRIBUTES_CONFIG
    const config =
      CAT_ATTRIBUTES_CONFIG[field as keyof typeof CAT_ATTRIBUTES_CONFIG];
    if (config?.mapping?.[value]) {
      return config.mapping[value].label;
    }
    // neutered 是 boolean，需要特殊处理
    if (field === "neutered") {
      return value === "true" ? "已绝育" : "未绝育";
    }
    return value;
  }

  export function formatAuditAction(action: string): string {
    const MAP: Record<string, string> = {
      create: "新增",
      update: "修改",
      delete: "删除",
    };
    return MAP[action] || action;
  }

  export function formatAuditSummary(log: {
    action: string;
    field: string;
    old_value: string | null;
    new_value: string | null;
  }): string {
    const fieldLabel = formatAuditField(log.field);
    const action = formatAuditAction(log.action);

    if (log.action === "create") {
      if (log.field === "tag") return `添加了标签「${log.new_value}」`;
      return `${action}${fieldLabel}：${formatAuditValue(log.field, log.new_value)}`;
    }
    if (log.action === "update") {
      return `将${fieldLabel}从「${formatAuditValue(log.field, log.old_value)}」改为「${formatAuditValue(log.field, log.new_value)}」`;
    }
    if (log.action === "delete") {
      if (log.field === "tag") return `删除了标签「${log.old_value}」`;
      return `删除了${fieldLabel}`;
    }
    return "";
  }
  ```

- [ ] 5. UI: Animated Segmented Control（`components/ui/animated-segmented-control.tsx`）

  **Public API (必须严格遵守)**:

  ```typescript
  type Tab = {
    key: string; // 如 "comments" | "audit"
    label: string; // 如 "评论" | "足迹"
    count?: number; // 可选，如 12
  };

  type AnimatedSegmentedControlProps = {
    tabs: Tab[];
    activeKey: string;
    onChange: (key: string) => void;
    disabled?: boolean;
  };
  ```

  **Implementation Notes (avoid jank)**:
  - 使用 `onLayout` 获取容器宽度；`segmentWidth = containerWidth / tabs.length`
  - thumb 用 `Animated.View`（来自 `react-native-reanimated`）+ `withTiming({ duration: 200 })` 平滑过渡
  - `count` 渲染为 `label + " (" + count + ")"`（与现有"评论(x)"风格一致）
  - `onPress` 时：
    1. 若 `disabled` 或 `key === activeKey` → 直接 return
    2. `selectionAsync()` 轻触反馈（来自 `expo-haptics`）
    3. `onChange(newKey)` 触发父层状态更新
  - 使用 `useAnimatedStyle` + `useSharedValue` 驱动 thumb 位置（参考 `components/ui/like-button.tsx`）

  **Theme Usage**:

  ```typescript
  const colors =
    useColorScheme() === "dark"
      ? ANIMATED_SEGMENTED_CONTROL_THEME.dark
      : ANIMATED_SEGMENTED_CONTROL_THEME.light;
  ```

  **References**:
  - Reanimated patterns: `components/ui/like-button.tsx` (`useSharedValue`, `useAnimatedStyle`, `withTiming`)
  - Haptics: `expo-haptics` (`selectionAsync`)
  - Theme selector: `app/cat/[id].tsx:56-57` (二选一范式)

  **Acceptance Criteria**:
  - [ ] 切换时 thumb 动画平滑（无闪烁）
  - [ ] 触发 haptics（`selectionAsync`）

- [ ] 6. Item: AuditLogItem（`components/cat/audit-log-item.tsx`）

  **What to do**:
  - 输入：`log: AuditLog`, `isFirst?: boolean`, `isLast?: boolean`（用于时间轴线显示）
  - 左侧时间轴视觉：
    - `line`: 1px 宽竖线（从上到下贯穿，`isFirst` 则不显示上方，`isLast` 则不显示下方）
    - `dot`: 8-10px 圆点（根据 `action` 类型着色：create=绿色，update=蓝色，delete=红色）
    - `icon`: 可选，根据 `action` 显示对应 Ionicons（如 `add-circle`, `create`, `trash`）
  - 右侧内容：
    - 用户头像 + 名字（复用 `CommentItem` 的 avatar 兜底逻辑：`Ionicons name="paw"`）
    - 时间：`date-fns` + `formatDistanceToNow` + `zhCN`
    - 文案：调用 `formatAuditSummary(log)` 生成的可读文本

  **Theme Usage**:

  ```typescript
  const colors =
    useColorScheme() === "dark"
      ? AUDIT_LOG_ITEM_THEME.dark
      : AUDIT_LOG_ITEM_THEME.light;
  // 结构示例：
  // { card, border, title, subtitle, time, line, dot, icon, iconBg }
  ```

  **Implementation Pattern (Timeline visual)**:

  ```typescript
  // 左侧时间轴容器
  <View style={styles.timeline}>
    {/* 上半段线 - 不显示 if isFirst */}
    {!isFirst && <View style={[styles.line, { backgroundColor: colors.line }]} />}
    {/* 圆点/图标 */}
    <View style={[styles.dot, { backgroundColor: colors.dot }]} />
    {/* 下半段线 - 不显示 if isLast */}
    {!isLast && <View style={[styles.line, { backgroundColor: colors.line }]} />}
  </View>
  ```

  **References**:
  - `components/comment/comment-item.tsx`（avatar 兜底 icon、time 文案、布局）
  - `components/cat/tag-item.tsx`（isFirst/isLast 时间轴视觉）

  **Acceptance Criteria**:
  - [ ] 单条足迹渲染不依赖外部 state
  - [ ] 时间轴线在首/末 item 处正确隐藏（不溢出）

- [ ] 7. Section: CatCommentsSection（`components/cat/cat-comments-section.tsx`）

  **What to do**:
  - 从 `app/cat/[id].tsx` 迁移：评论标题 + FlashList `CommentItem` + 空态
  - 使用 `FlashList`（来自 `@shopify/flash-list`）替代原 `.map()` + ScrollView
  - 分页：使用 FlashList 的 `onEndReached` + `onEndReachedThreshold`（默认 0.5）
  - props（建议）：`catId`, `comments`, `onReply`, `fetchNextPage`, `isFetchingNextPage`, `hasNextPage`, `colors?`（或内部自取 theme）
  - 不负责数据拉取；由页面继续使用 `useComments`

  **Implementation (FlashList v2 with Pagination)**:

  ```typescript
  // 不需要 estimatedItemSize，FlashList v2 自动处理变高 item
  <FlashList
    data={comments}
    renderItem={({ item, index }) => (
      <CommentItem
        comment={item}
        isFirst={index === 0}
        isLast={index === comments.length - 1}
        onReply={onReply}
      />
    )}
    estimatedItemSize={80} // v2 可选，仅作优化 hint
    onEndReached={() => hasNextPage && fetchNextPage()}
    onEndReachedThreshold={0.5}
    ListEmptyComponent={<EmptyState />}
    ListFooterComponent={isFetchingNextPage ? <LoadingIndicator /> : null}
    keyExtractor={(item) => item.id}
  />
  ```

  **References**:
  - `app/cat/[id].tsx:255-283`（现有实现段）
  - `app/(tabs)/home.tsx`（FlashList 使用示例）

- [ ] 8. Section: CatAuditSection（`components/cat/cat-audit-section.tsx`）

  **What to do**:
  - 内部使用 `useCatAuditLogs(catId, { enabled, limit, offset })`（enabled 由页面传入）
  - 展示：标题（"足迹(x)"）+ FlashList `AuditLogItem` + 空态 + 加载指示
  - 分页：使用 FlashList 的 `onEndReached` + `onEndReachedThreshold`（默认 0.5）
  - FlashList v2 支持变高 item，无需预估高度

  **Implementation (FlashList v2)**:

  ```typescript
  <FlashList
    data={auditLogs}
    renderItem={({ item, index }) => (
      <AuditLogItem
        log={item}
        isFirst={index === 0}
        isLast={index === auditLogs.length - 1}
      />
    )}
    estimatedItemSize={100} // v2 可选，仅作优化 hint
    onEndReached={() => fetchNextPage()}
    onEndReachedThreshold={0.5}
    ListEmptyComponent={<EmptyState />}
    ListFooterComponent={isFetchingNextPage ? <LoadingIndicator /> : null}
    keyExtractor={(item, index) => `${item.id}-${index}`}
  />
  ```

  **References**:
  - `app/(tabs)/home.tsx`（FlashList 使用示例）
  - `components/cat/audit-log-item.tsx`（待创建）

- [ ] 9. Integrate: `app/cat/[id].tsx` 瘦身集成

  **What to do**:
  - 新增 `activeTab: "comments" | "audit"` 状态
  - 在 comments 区域上方插入 `AnimatedSegmentedControl`
  - `activeTab === "comments"` → 渲染 `CatCommentsSection` + `CommentInput`
  - `activeTab === "audit"` → 渲染 `CatAuditSection`，并隐藏 `CommentInput`（避免遮挡时间轴）
  - Tab 切换动画：使用 `FadeIn/FadeOut` 或 `LinearTransition`（参照项目现有 modal/列表动画）

  **Integration Details (Code Structure)**:

  ```typescript
  // app/cat/[id].tsx

  // 1. 状态定义
  const [activeTab, setActiveTab] = useState<"comments" | "audit">("comments");

  // 2. Tab 配置
  const tabs = [
    { key: "comments", label: "评论", count: comments?.length ?? 0 },
    { key: "audit", label: "足迹", count: auditCount ?? 0 },
  ];

  // 3. 渲染结构
  <View>
    {/* 头部信息... */}

    {/* Tab Switcher */}
    <AnimatedSegmentedControl
      tabs={tabs}
      activeKey={activeTab}
      onChange={(key) => setActiveTab(key as typeof activeTab)}
    />

    {/* Content Area with Animation */}
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.contentArea}
    >
      {activeTab === "comments" ? (
        <>
          <CatCommentsSection
            comments={comments}
            onReply={handleReply}
          />
          <CommentInput
            catId={catId}
            replyingTo={replyingTo}
            onCancelReply={() => setReplyingTo(null)}
          />
        </>
      ) : (
        <CatAuditSection catId={catId} />
      )}
    </Animated.View>
  </View>
  ```

  **CommentInput Visibility Logic**:
  - `activeTab === "comments"` 时显示（允许用户评论）
  - `activeTab === "audit"` 时隐藏（避免遮挡足迹时间轴视觉）

  **Acceptance Criteria**:
  - [ ] 切换 Tab 时有平滑过渡动画
  - [ ] 足迹模式下 `CommentInput` 完全不可见（`display: none` 而非仅 `opacity: 0`）
  - [ ] 页面代码行数明显减少（< 300 行）

---

## Out of Scope (Guardrails)

- 不做复杂 diff（如 description 的逐字差异高亮）

---

## Success Criteria

### Verification Commands

```bash
pnpm tsc --noEmit
pnpm export
```

### Final Checklist

- [ ] `app/cat/[id].tsx` 代码行数 < 300 行，逻辑清晰
- [ ] 评论和足迹分别封装在独立的 Section 组件中
- [ ] Tab 切换有 Reanimated 动画 + Haptics 反馈
- [ ] 所有字段/值/动作中文化，无英文枚举泄露
- [ ] 足迹模式下 CommentInput 完全隐藏
- [ ] 通过 `pnpm tsc --noEmit` 和 `pnpm export`
