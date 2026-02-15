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

  **RPC 已提供完整 SQL**，复制到 Supabase Dashboard 执行即可。

  **Acceptance Criteria**:
  - [x] RPC 函数支持 limit/offset 参数（SQL 已提供）
  - [x] `useComments` hook 改为 `useInfiniteQuery`
  - [x] `CatCommentsSection` 能调用 `fetchNextPage()` 获取更多评论

- [x] 1. Theme: 新增组件专属主题（`constants/theme.ts`）

  **Acceptance Criteria**:
  - [x] 新增主题常量出现在 `export { ... }` 列表中
  - [x] 新增主题 key 均为 `camelCase`

- [x] 2. Types: 定义审计日志类型（`types/audit.ts`）

- [x] 3. Data: service + hook（按需加载 + 分页）

  **Acceptance Criteria**:
  - [x] 通过 `pnpm tsc --noEmit`（类型正确）
  - [x] hook 支持 limit/offset（为后续"加载更多"预留）
  - [x] `CatAuditSection` 能调用 `fetchNextPage()` 并把新数据 append 到列表

- [x] 4. Lib: 审计文案中文化（`lib/audit-formatter.ts`）

  **Acceptance Criteria**:
  - [x] 页面渲染时不出现英文枚举值

- [x] 5. UI: Animated Segmented Control（`components/ui/animated-segmented-control.tsx`）

  **Acceptance Criteria**:
  - [x] 切换时 thumb 动画平滑（无闪烁）
  - [x] 触发 haptics（`selectionAsync`）

- [x] 6. Item: AuditLogItem（`components/cat/audit-log-item.tsx`）

  **Acceptance Criteria**:
  - [x] 单条足迹渲染不依赖外部 state
  - [x] 时间轴线在首/末 item 处正确隐藏（不溢出）

- [x] 7. Section: CatCommentsSection（`components/cat/cat-comments-section.tsx`）

- [x] 8. Section: CatAuditSection（`components/cat/cat-audit-section.tsx`）

- [x] 9. Integrate: `app/cat/[id].tsx` 瘦身集成

  **Acceptance Criteria**:
  - [x] 切换 Tab 时有平滑过渡动画
  - [x] 足迹模式下 `CommentInput` 完全不可见
  - [x] 页面代码行数明显减少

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
