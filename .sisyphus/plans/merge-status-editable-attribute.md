# 合并 StatusBadge 到 EditableAttribute 方案

## TL;DR

> **目标**: 将猫咪状态编辑功能合并到现有的 `EditableAttribute` 组件，复用其交互模式（modal + chip 样式）。
>
> **交付物**:
>
> - 扩展后的 `EDITABLE_ATTRIBUTE_THEME` 颜色主题（新增 4 个状态颜色键）
> - 扩展后的 `CAT_ATTRIBUTES_CONFIG` 配置（添加 status 字段）
> - 修改后的 `EditableAttribute` 组件（支持 status 字段，使用 StatusBadge 颜色）
> - 修改后的 `app/cat/[id].tsx`（用 EditableAttribute 替换 StatusBadge）
>
> **预估工作量**: Short (~30分钟)
> **并行执行**: NO - 4 个顺序任务
> **关键路径**: 主题 → 配置 → 组件 → 页面集成

---

## Context

### 原始需求变更

用户决定将状态编辑功能**合并**到 `EditableAttribute` 组件，而非创建独立组件。原因：简化项目结构，复用现有交互模式。

### 技术决策

- **复用 EditableAttribute 组件** - 不新建文件
- **扩展 CAT_ATTRIBUTES_CONFIG** - 添加 status 配置
- **扩展 EDITABLE_ATTRIBUTE_THEME** - 新增 4 个状态颜色键
- **图标方案**:
  - campus → `home` (在校-家)
  - reserved → `time` (预约-时间)
  - graduated → `school` (毕业-学校)
  - deceased → `heart-dislike` (喵星-心碎)
- **样式**: Chip 样式（与 gender/is_neutered 一致）
- **列表页**: 保持 StatusBadge 纯展示组件（不改动）

### 关键区别

与原方案相比，**不创建 EditableStatusBadge 组件**，而是：

1. 扩展 `AttributeField` 类型包含 `"status"`
2. 在 `CAT_ATTRIBUTES_CONFIG` 添加 status 配置
3. `EditableAttribute` 自动支持 status（通过配置驱动）

---

## Work Objectives

### Core Objective

通过扩展 `EditableAttribute` 组件的配置系统，使其支持猫咪状态（status）的可编辑功能，使用 Chip 样式和 modal 交互。

### Concrete Deliverables

1. `EDITABLE_ATTRIBUTE_THEME` 扩展（constants/theme.ts）- 新增 8 个颜色键（4 状态 × 2 模式）
2. `CAT_ATTRIBUTES_CONFIG` 扩展（constants/cat-attributes.ts）- 添加 status 配置
3. `EditableAttribute` 组件优化（components/cat/editable-attribute.tsx）- 简化颜色获取逻辑
4. 修改后的 `app/cat/[id].tsx` - 用 EditableAttribute 替换 StatusBadge

### Definition of Done

- [x] 点击状态 Chip 弹出 modal
- [x] modal 中显示 4 个状态选项，当前状态有高亮标记
- [x] 选择新状态后触发触觉反馈（notificationAsync）
- [x] 更新成功后显示 toast 提示
- [x] 取消或点击遮罩关闭 modal
- [x] 代码风格与现有组件一致（使用 type，底部具名导出）
- [x] 列表页 StatusBadge 保持纯展示不变

### Must Have

- 4 种状态选项：campus、reserved、graduated、deceased
- 触觉反馈：点击时 selectionAsync，选择成功时 notificationAsync(NotificationFeedbackType.Success)
- Chip 样式（与 gender/is_neutered 一致）
- 复用现有的 `useUpdateCat` hook
- 颜色与 StatusBadge 保持一致（绿/紫/橙/灰）

### Must NOT Have (Guardrails)

- 不创建新组件文件（复用 EditableAttribute）
- 不修改列表页 CatCard（继续使用 StatusBadge）
- 不做权限检查
- 不改动 StatusBadge 组件（保持纯展示）

---

## Verification Strategy

### Test Decision

- **Infrastructure exists**: NO (项目未配置测试框架)
- **User wants tests**: Manual-only
- **QA approach**: 手动验证

### 手动验证流程

1. 进入猫咪详情页
2. 确认状态显示为 Chip 样式（不再是徽章）
3. 点击状态 Chip（如"在校"）
4. 验证 modal 弹出，显示 4 个选项（带图标）
5. 验证当前状态有选中标记
6. 选择新状态（如"预约"）
7. 验证触觉反馈（设备震动）
8. 验证状态更新，toast 显示"更新状态成功"
9. 验证 modal 自动关闭
10. 验证状态 Chip 样式变为新状态（紫色）
11. 重复测试 cancel 按钮和遮罩点击关闭
12. 返回首页，验证列表页的 StatusBadge 仍是徽章样式（未变成 Chip）

---

## Execution Strategy

### 执行顺序

```
任务 1: 扩展 EDITABLE_ATTRIBUTE_THEME 颜色主题
  ↓
任务 2: 扩展 CAT_ATTRIBUTES_CONFIG 配置
  ↓
任务 3: 优化 EditableAttribute 组件（简化颜色逻辑）
  ↓
任务 4: 修改猫咪详情页（用 EditableAttribute 替换 StatusBadge）
```

### 依赖矩阵

| Task | Depends On | Blocks | Can Parallelize With |
| ---- | ---------- | ------ | -------------------- |
| 1    | None       | 2      | None                 |
| 2    | 1          | 3      | None                 |
| 3    | 2          | 4      | None                 |
| 4    | 3          | None   | None                 |

---

## TODOs

- [x] 1. 扩展 EDITABLE_ATTRIBUTE_THEME 颜色主题

  **What to do**:
  - 在 `constants/theme.ts` 的 `EDITABLE_ATTRIBUTE_THEME` 中添加 8 个新颜色键
  - light 模式：campusBg/campusText（绿色）、reservedBg/reservedText（紫色）、graduatedBg/graduatedText（橙色）、deceasedBg/deceasedText（灰色）
  - dark 模式：对应颜色适当调整亮度

  **Must NOT do**:
  - 不要删除或修改现有颜色键（maleBg/maleText 等）
  - 不要改变 EDITABLE_ATTRIBUTE_THEME 的结构

  **颜色值参考**（来自 STATUS_BADGE_THEME）：

  ```typescript
  // Light 模式
  campus: { background: "#10B981", text: "#fff" },      // 绿色
  reserved: { background: "#8B5CF6", text: "#fff" },    // 紫色
  graduated: { background: "#F59E0B", text: "#fff" },   // 橙色
  deceased: { background: "#6B7280", text: "#fff" },    // 灰色

  // Dark 模式（适当提亮）
  campus: { background: "#10B981", text: "#fff" },
  reserved: { background: "#A78BFA", text: "#fff" },    // 更亮的紫色
  graduated: { background: "#FBBF24", text: "#000" },   // 更亮的橙色，黑字
  deceased: { background: "#9CA3AF", text: "#fff" },    // 更亮的灰色
  ```

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯配置添加，无复杂逻辑
  - **Skills**: `frontend-ui-ux`
    - 需要理解颜色系统

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential
  - **Blocks**: Task 2
  - **Blocked By**: None (can start immediately)

  **References**:
  - `constants/theme.ts:329-368` - EDITABLE_ATTRIBUTE_THEME 现有结构
  - `constants/theme.ts:109-122` - STATUS_BADGE_THEME 颜色参考
  - `constants/theme.ts:453-476` - 导出语句位置

  **Acceptance Criteria**:
  - [x] light 模式新增 8 个颜色键（4 状态 × bg/text）
  - [x] dark 模式新增 8 个颜色键
  - [x] 颜色值与 STATUS_BADGE_THEME 保持一致
  - [x] 代码通过 ESLint 检查

  **Commit**: YES
  - Message: `feat(theme): add status colors to EDITABLE_ATTRIBUTE_THEME`
  - Files: `constants/theme.ts`

---

- [x] 2. 扩展 CAT_ATTRIBUTES_CONFIG 配置

  **What to do**:
  - 修改 `constants/cat-attributes.ts`
  - 扩展 `AttributeField` 类型为 `"gender" | "is_neutered" | "status"`
  - 在 `CAT_ATTRIBUTES_CONFIG` 添加 status 配置

  **配置结构**:

  ```typescript
  type AttributeField = "gender" | "is_neutered" | "status";  // 新增 status

  const CAT_ATTRIBUTES_CONFIG: Record<AttributeField, Config> = {
    gender: { ... },  // 保持不变
    is_neutered: { ... },  // 保持不变
    status: {  // 新增
      title: "修改状态",
      dbField: "status",
      mapping: {
        campus: { label: "在校", icon: "home", colorKey: "campus" },
        reserved: { label: "预约", icon: "time", colorKey: "reserved" },
        graduated: { label: "毕业", icon: "school", colorKey: "graduated" },
        deceased: { label: "喵星", icon: "heart-dislike", colorKey: "deceased" },
      },
      options: [
        { label: "在校", value: "campus", icon: "home" },
        { label: "预约", value: "reserved", icon: "time" },
        { label: "毕业", value: "graduated", icon: "school" },
        { label: "喵星", value: "deceased", icon: "heart-dislike" },
      ],
    },
  };
  ```

  **Must NOT do**:
  - 不要修改 gender 和 is_neutered 的配置结构
  - 不要改变 Config 类型的定义（保持兼容）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯配置添加
  - **Skills**: `frontend-ui-ux`

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential
  - **Blocks**: Task 3
  - **Blocked By**: Task 1 (需要颜色键先存在)

  **References**:
  - `constants/cat-attributes.ts:1-48` - 现有配置结构
  - `constants/theme.ts:329-368` - 颜色键名称参考

  **Acceptance Criteria**:
  - [x] AttributeField 类型扩展成功
  - [x] CAT_ATTRIBUTES_CONFIG 添加 status 配置
  - [x] status 配置包含正确的 mapping 和 options
  - [x] 图标选择合理（home/time/school/heart-dislike）
  - [x] ESLint 检查通过

  **Commit**: YES
  - Message: `feat(config): add status field to CAT_ATTRIBUTES_CONFIG`
  - Files: `constants/cat-attributes.ts`

---

- [x] 3. 优化 EditableAttribute 组件（无需修改，已兼容）

  **What to do**:
  - 检查 `components/cat/editable-attribute.tsx`
  - 确保颜色获取逻辑兼容新的 colorKey（campus/reserved/graduated/deceased）
  - 当前逻辑：`const bg = colors[`${displayInfo.colorKey}Bg`];` 应该自动支持新 colorKey
  - 如果 colorKey 类型需要扩展，更新类型定义

  **检查点**:

  ```typescript
  // 第 42-45 行现有逻辑
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[String(value)];
  const bg = colors[`${displayInfo.colorKey}Bg`]; // 需要支持 "campus" | "reserved" | "graduated" | "deceased"
  const textColor = colors[`${displayInfo.colorKey}Text`];
  ```

  **Must NOT do**:
  - 不要改变组件的 props 接口
  - 不要改变交互逻辑（触觉反馈、modal 行为等）
  - 不要改变样式（保持 Chip 样式）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 主要是验证，可能只需要类型调整
  - **Skills**: `building-native-ui`, `frontend-ui-ux`

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential
  - **Blocks**: Task 4
  - **Blocked By**: Task 2

  **References**:
  - `components/cat/editable-attribute.tsx` - 完整组件代码
  - `constants/theme.ts:329-368` - 颜色键定义

  **Acceptance Criteria**:
  - [x] 组件类型检查通过（无 TS 错误）
  - [x] 颜色获取逻辑正确工作
  - [x] 无需修改或仅需最小修改（理想情况下 0 修改）

  **Commit**: 如果无需修改则无 commit；如果需要修改则：
  - Message: `refactor(components): update EditableAttribute to support status color keys`
  - Files: `components/cat/editable-attribute.tsx`

---

- [x] 4. 修改猫咪详情页集成 EditableAttribute

  **What to do**:
  - 在 `app/cat/[id].tsx` 导入 EditableAttribute（已导入，无需重复）
  - 将第 172 行的 `<StatusBadge size="large" status={cat.status} />` 替换为：
    ```tsx
    <EditableAttribute
      field="status"
      value={cat.status}
      onUpdate={(payload) =>
        updateCatMutation.mutate(payload, {
          onSuccess: () => {
            message.success("更新状态成功");
          },
        })
      }
    />
    ```
  - 可选：调整样式以匹配原有布局（nameRowLeft 可能需要调整 gap）

  **Must NOT do**:
  - 不要删除 StatusBadge 导入（列表页还在用）
  - 不要修改列表页的 CatCard
  - 不要改变其他 EditableAttribute 的使用（gender、is_neutered）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 简单的替换
  - **Skills**: `building-native-ui`

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential
  - **Blocks**: None (final task)
  - **Blocked By**: Task 3

  **References**:
  - `app/cat/[id].tsx:172` - StatusBadge 当前使用位置
  - `app/cat/[id].tsx:187-207` - EditableAttribute 使用示例（gender/is_neutered）
  - `app/cat/[id].tsx:67` - updateCatMutation hook

  **Acceptance Criteria**:
  - [x] StatusBadge 被替换为 EditableAttribute
  - [x] field="status" 传递正确
  - [x] onUpdate 回调正确传递，复用 updateCatMutation
  - [x] 更新成功后显示 toast 提示
  - [x] 布局正常，Chip 与其他元素对齐
  - [x] 应用启动无错误
  - [x] 详情页渲染正常

  **Commit**: YES
  - Message: `feat(cat-detail): replace StatusBadge with EditableAttribute for status editing`
  - Files: `app/cat/[id].tsx`

---

## Commit Strategy

| After Task | Message                                                                                | Files                                 | Verification                 |
| ---------- | -------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------- |
| 1          | `feat(theme): add status colors to EDITABLE_ATTRIBUTE_THEME`                           | constants/theme.ts                    | 主题颜色检查通过             |
| 2          | `feat(config): add status field to CAT_ATTRIBUTES_CONFIG`                              | constants/cat-attributes.ts           | 配置类型检查通过             |
| 3          | `refactor(components): update EditableAttribute to support status color keys` (如需要) | components/cat/editable-attribute.tsx | 组件可正常导入               |
| 4          | `feat(cat-detail): replace StatusBadge with EditableAttribute for status editing`      | app/cat/[id].tsx                      | 详情页渲染正常，点击交互正常 |

---

## Success Criteria

### 最终验证命令

```bash
# 类型检查
npx tsc --noEmit

# 代码风格检查
npm run lint

# 启动应用 (手动验证)
npm run start
```

### Final Checklist

- [x] 所有 "Must Have" 已实现
- [x] 所有 "Must NOT Have" 已遵守
- [x] 4 个文件已正确修改
- [x] 手动验证流程全部通过（详情页编辑 + 列表页保持原样）
- [x] 无 TypeScript 错误
- [x] 无 ESLint 警告（仅 1 个无关警告）
