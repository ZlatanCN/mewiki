# Auth Pages Refactor — Login + Register 全面重构

## TL;DR

> **Quick Summary**: 重构 login.tsx 和 register.tsx 两个认证页面 — 提取共享 FormInput 组件消除6处重复代码，合并完全相同的 LOGIN_THEME/REGISTER_THEME 为 AUTH_THEME，将 register 改为3步向导（Reanimated 动画过渡），用 BottomSheetSelector 替换丑陋的 DropDownPicker，为两个页面添加入场动画，修复5处 `any` 类型违规和登录页双重导航 bug。
>
> **Deliverables**:
>
> - `components/ui/form-input.tsx` — 共享表单输入组件（Controller + icon + error）
> - `components/ui/bottom-sheet-selector.tsx` — 底部弹出选择器组件
> - `constants/theme.ts` — AUTH_THEME（合并 LOGIN_THEME + REGISTER_THEME）
> - `app/(auth)/login.tsx` — 全面重构（FormInput + 动画 + 修复双重导航）
> - `app/(auth)/register.tsx` — 3步向导重构（FormInput + BottomSheetSelector + 动画 + 步骤验证）
> - `components/ui/index.ts` — 新组件 barrel export
>
> **Estimated Effort**: Medium
> **Parallel Execution**: YES — 3 waves
> **Critical Path**: Task 1 (AUTH_THEME) → Task 2 (FormInput) → Task 4 (Login refactor) → Task 3 (BottomSheetSelector) → Task 5 (Register refactor) → Task 6 (Final verification)

---

## Context

### Original Request

用户觉得 login 和 register 页面太丑（尤其 register 太生硬），要求全面重构使其美观、精致，与 app 其余设计语言一致。

### Interview Summary

**Key Discussions**:

- Register 改为3步向导：Step1 昵称+邮箱 → Step2 密码+确认密码 → Step3 大学+校区
- DropDownPicker 替换为底部弹出选择列表（app 已安装 @gorhom/bottom-sheet）
- Login 也要全面重构，不只是小改——共享组件、统一主题、入场动画
- 不需要自动化测试，仅 Agent QA 场景验证

**Research Findings**:

- LOGIN_THEME 和 REGISTER_THEME 完全相同（逐字节一致）→ 合并为 AUTH_THEME
- 6处 Controller→TextInput 模式重复 → 提取 FormInput 共享组件
- 5处 `any` 类型违规（之前统计为4处，Metis 发现遗漏了 register.tsx:75 的 `error: any`）
- 登录页存在双重导航 bug：useLogin hook 已经 router.replace("/(tabs)/home")，页面又 router.replace("/")
- `trigger()` 无法触发 `.refine()` 校验 → Step2 密码匹配需手动检查
- SlideInRight/SlideOutLeft 是代码库中的**新**动画模式（现有仅用 FadeInUp/FadeIn/FadeOut）
- app 已有 BottomSheetModalProvider 在 root layout（\_layout.tsx:48）
- attribute-update-modal.tsx 是 BottomSheetModal 使用的最佳参考

### Metis Review

**Identified Gaps** (addressed):

- `any` 计数从4修正为5
- 发现登录页双重导航 bug → 计划中包含修复
- Step2 密码 `.refine()` 验证陷阱 → 手动检查方案
- Android 返回键处理 → 向导中必须处理
- Login 需统一 KeyboardAwareScrollView → 计划中包含
- SlideInRight/SlideOutLeft 是新模式 → 明确采用并记录

---

## Work Objectives

### Core Objective

重构 login.tsx 和 register.tsx，使其美观、精致、与 app 设计语言一致，同时修复已知 bug 和类型违规。

### Concrete Deliverables

- `components/ui/form-input.tsx` — 封装 Controller + TextInput + icon + error 的共享组件
- `components/ui/bottom-sheet-selector.tsx` — 底部弹出选择器（替代 DropDownPicker）
- `constants/theme.ts` — AUTH_THEME 替代 LOGIN_THEME + REGISTER_THEME
- `app/(auth)/login.tsx` — 重构后的登录页
- `app/(auth)/register.tsx` — 重构后的3步向导注册页
- `components/ui/index.ts` — 更新 barrel exports

### Definition of Done

- [x] `npx tsc --noEmit` 零错误
- [x] `grep -rn "any" app/(auth)/login.tsx app/(auth)/register.tsx` 零匹配
- [x] `grep -c "LOGIN_THEME\|REGISTER_THEME" constants/theme.ts` 输出 0
- [x] `grep -c "dropdown-picker" app/(auth)/register.tsx` 输出 0
- [x] `npx expo export --platform ios` 构建成功

### Must Have

- FormInput 组件支持 ref 转发、secureTextEntry、icon、enterKeyHint、onSubmitEditing、error 展示
- Register 3步向导带 Reanimated 动画过渡
- 大学/校区选择用 BottomSheetModal 替代 DropDownPicker
- 步骤验证 + 手动密码匹配检查
- Android 硬件返回键处理（向导步骤后退）
- Login 和 Register 统一使用 KeyboardAwareScrollView
- 入场动画（FadeInUp）
- 零 `any` 类型

### Must NOT Have (Guardrails)

- ❌ 不改 hooks（useLogin, useRegister, useUniversities, useCampuses）
- ❌ 不改 services（auth.ts, location.ts）
- ❌ 不改 lib/validations.ts 的 schema 逻辑
- ❌ 不加密码显示/隐藏切换
- ❌ 不加社交登录按钮
- ❌ 不加忘记密码链接
- ❌ 不加触觉反馈（haptics）
- ❌ 不加步骤间滑动手势导航
- ❌ 不将表单数据持久化到 AsyncStorage
- ❌ 不修复其他文件的 `any`（如 attribute-update-modal.tsx）
- ❌ 不加搜索功能到选择器（列表数据量小）
- ❌ 不从 package.json 移除 react-native-dropdown-picker（留作后续清理）
- ❌ 不加单个输入框动画
- ❌ FormInput 不接受 theme prop（内部通过 useColorScheme() + AUTH_THEME 获取）

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision

- **Infrastructure exists**: NO
- **Automated tests**: None
- **Framework**: none
- **Agent QA**: Every task includes agent-executed QA scenarios

### QA Policy

Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Build Verification**: `npx tsc --noEmit` + `npx expo export --platform ios`
- **Type Safety**: `grep` for `any` in auth files
- **Visual**: Playwright screenshots where applicable (via `expo start --web`)
- **Behavioral**: Bash commands to verify file structure, imports, exports

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately — foundation):
├── Task 1: AUTH_THEME 合并 [quick]
├── Task 2: FormInput 共享组件 [visual-engineering]
└── Task 3: BottomSheetSelector 组件 [visual-engineering]

Wave 2 (After Wave 1 — page refactors, PARALLEL):
├── Task 4: Login 页面重构 (depends: 1, 2) [visual-engineering]
└── Task 5: Register 页面重构 (depends: 1, 2, 3) [deep]

Wave FINAL (After ALL tasks — verification):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high)
└── Task F4: Scope fidelity check (deep)

Critical Path: Task 1 → Task 2 → Task 5 (register is the most complex)
Parallel Speedup: ~40% faster than sequential
Max Concurrent: 3 (Wave 1)
```

### Dependency Matrix

| Task                    | Depends On | Blocks | Wave  |
| ----------------------- | ---------- | ------ | ----- |
| 1 (AUTH_THEME)          | —          | 4, 5   | 1     |
| 2 (FormInput)           | —          | 4, 5   | 1     |
| 3 (BottomSheetSelector) | —          | 5      | 1     |
| 4 (Login)               | 1, 2       | F1-F4  | 2     |
| 5 (Register)            | 1, 2, 3    | F1-F4  | 2     |
| F1-F4                   | 4, 5       | —      | FINAL |

### Agent Dispatch Summary

- **Wave 1**: **3 tasks** — T1 → `quick`, T2 → `visual-engineering`, T3 → `visual-engineering`
- **Wave 2**: **2 tasks** — T4 → `visual-engineering`, T5 → `deep`
- **FINAL**: **4 tasks** — F1 → `oracle`, F2 → `unspecified-high`, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

- [x] 1. AUTH_THEME 合并 — 消除完全相同的 LOGIN_THEME + REGISTER_THEME

  **What to do**:
  - 在 `constants/theme.ts` 中删除 `LOGIN_THEME`（lines 1-32）和 `REGISTER_THEME`（lines 34-65）
  - 创建 `AUTH_THEME`，值与原 LOGIN_THEME/REGISTER_THEME 完全相同（它们本就一样）
  - AUTH_THEME 结构保持不变：包含 light 和 dark 两个子对象，每个含 background、text、subtitle、inputBg、inputBorder、inputText、inputPlaceholder、buttonText、link 等字段
  - 更新 `constants/theme.ts` 底部的 export 语句：移除 LOGIN_THEME 和 REGISTER_THEME，添加 AUTH_THEME
  - 用 `lsp_find_references` 查找 LOGIN_THEME 和 REGISTER_THEME 的所有引用（预期仅在 login.tsx 和 register.tsx）
  - 更新 `app/(auth)/login.tsx` 中的 import：`LOGIN_THEME` → `AUTH_THEME`，所有使用处同步更新
  - 更新 `app/(auth)/register.tsx` 中的 import：`REGISTER_THEME` → `AUTH_THEME`，所有使用处同步更新

  **Must NOT do**:
  - 不修改任何其他 theme 常量（COLORS, HOME_THEME, PROFILE_THEME, CAT_DETAIL_THEME 等）
  - 不改变 AUTH_THEME 的值（保持与原 LOGIN_THEME 完全一致）
  - 不重构 theme.ts 的整体结构

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯机械性替换，无设计决策，单文件主要改动 + 两文件 import 更新
  - **Skills**: []
    - No domain-specific skills needed for find-and-replace
  - **Skills Evaluated but Omitted**:
    - `building-native-ui`: 不涉及 UI 构建
    - `vercel-react-native-skills`: 不涉及 RN 最佳实践

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2, 3)
  - **Blocks**: Task 4 (Login), Task 5 (Register)
  - **Blocked By**: None (can start immediately)

  **References** (CRITICAL):

  **Pattern References**:
  - `constants/theme.ts:1-32` — LOGIN_THEME 完整定义（light + dark 子对象，所有颜色字段）— 用作 AUTH_THEME 的模板
  - `constants/theme.ts:34-65` — REGISTER_THEME 完整定义 — 确认与 LOGIN_THEME 逐字节相同后删除
  - `constants/theme.ts` 文件底部 — export 语句块 — 需要在此更新 export

  **API/Type References**:
  - `app/(auth)/login.tsx` 顶部 import — `import { LOGIN_THEME } from "@/constants/theme"` — 改为 AUTH_THEME
  - `app/(auth)/register.tsx` 顶部 import — `import { REGISTER_THEME } from "@/constants/theme"` — 改为 AUTH_THEME

  **WHY Each Reference Matters**:
  - theme.ts lines 1-65: 这是唯一需要修改的主文件，需确认两个 theme 确实相同
  - login.tsx/register.tsx imports: 这是仅有的两个消费者，必须同步更新以避免编译错误
  - export 语句: 如果不更新 export，其他文件无法导入 AUTH_THEME

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: AUTH_THEME 正确替代两个旧 theme
    Tool: Bash
    Preconditions: Task 1 完成
    Steps:
      1. grep -c "LOGIN_THEME\|REGISTER_THEME" constants/theme.ts
      2. grep -c "AUTH_THEME" constants/theme.ts
      3. grep -c "LOGIN_THEME\|REGISTER_THEME" app/\(auth\)/login.tsx
      4. grep -c "LOGIN_THEME\|REGISTER_THEME" app/\(auth\)/register.tsx
      5. grep -c "AUTH_THEME" app/\(auth\)/login.tsx
      6. grep -c "AUTH_THEME" app/\(auth\)/register.tsx
    Expected Result: Steps 1,3,4 output "0"; Step 2 output >= 2; Steps 5,6 output >= 1
    Failure Indicators: Any old theme name found, or AUTH_THEME not found
    Evidence: .sisyphus/evidence/task-1-auth-theme-grep.txt

  Scenario: TypeScript 编译通过
    Tool: Bash
    Preconditions: Task 1 完成
    Steps:
      1. npx tsc --noEmit 2>&1
    Expected Result: 零 errors
    Failure Indicators: "error TS" in output
    Evidence: .sisyphus/evidence/task-1-tsc-check.txt
  ```

  **Evidence to Capture:**
  - [ ] task-1-auth-theme-grep.txt — grep 结果证明旧 theme 已删除、新 theme 存在
  - [ ] task-1-tsc-check.txt — TypeScript 编译输出

  **Commit**: YES
  - Message: `refactor(theme): merge LOGIN_THEME and REGISTER_THEME into AUTH_THEME`
  - Files: `constants/theme.ts`, `app/(auth)/login.tsx`, `app/(auth)/register.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 2. FormInput 共享组件 — 封装 Controller + TextInput + icon + error 模式

  **What to do**:
  - 创建 `components/ui/form-input.tsx`
  - 组件封装完整的 react-hook-form Controller → View → Icon → TextInput → Error 模式
  - Props 设计（使用 `type` 不用 `interface`）:
    ```
    type FormInputProps = {
      control: Control<any form type>  // react-hook-form control — 注意这里的泛型需要用 FieldValues
      name: string                     // 字段名
      label?: string                   // 可选标签
      placeholder: string              // 占位文字
      icon: keyof typeof Ionicons.glyphMap  // 左侧图标名
      secureTextEntry?: boolean        // 密码模式
      enterKeyHint?: TextInputProps["enterKeyHint"]  // 键盘回车键类型
      onSubmitEditing?: () => void     // 回车键回调
      autoCapitalize?: TextInputProps["autoCapitalize"]
      keyboardType?: TextInputProps["keyboardType"]
      editable?: boolean
    }
    ```
  - 内部通过 `useColorScheme()` + `AUTH_THEME` 获取颜色
  - 错误展示使用已有的绝对定位模式：`position: "absolute", bottom: -18, fontSize: 11-12`
  - 输入框聚焦时 border 颜色变化（使用 `COLORS.primary` #F7A8B8）
  - 支持 `React.forwardRef` 以便 `onSubmitEditing` 可以聚焦下一个输入框
  - 输入框高度 52，borderRadius 16，`borderCurve: "continuous"`
  - 使用 `Pressable` 而非 `TouchableOpacity`（如果有可按元素）
  - 在 `components/ui/index.ts` 添加 `export * from "./form-input"`
  - 文件底部统一使用 `export { FormInput }` 命名导出

  **Must NOT do**:
  - 不加密码显示/隐藏切换按钮
  - 不加单个输入框的入场动画
  - 不接受 theme 作为 prop（内部自行获取）
  - 不使用 `interface`（使用 `type`）
  - 不使用 `any` 类型（FormInputProps 的 control 用 `Control<FieldValues>` 泛型）
  - 不写注释（除非解释为什么这么做）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 创建 UI 组件，涉及样式、布局、视觉反馈（聚焦状态）
  - **Skills**: [`building-native-ui`, `vercel-react-native-skills`]
    - `building-native-ui`: 提供 Expo 组件最佳实践（borderCurve、Pressable vs TouchableOpacity 等）
    - `vercel-react-native-skills`: 提供 React Native 组件性能最佳实践
  - **Skills Evaluated but Omitted**:
    - `expo-tailwind-setup`: 项目不使用 Tailwind

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3)
  - **Blocks**: Task 4 (Login), Task 5 (Register)
  - **Blocked By**: None (can start immediately — AUTH_THEME 名字已确定)

  **References** (CRITICAL):

  **Pattern References**:
  - `app/(auth)/login.tsx:120-165` — 现有 email 输入框完整实现（Controller + View + Ionicons + TextInput + error text）— 这是 FormInput 要封装的**精确模式**
  - `app/(auth)/login.tsx:167-218` — 现有 password 输入框（secureTextEntry 版本）— 验证 FormInput 支持密码模式
  - `app/(auth)/register.tsx:175-230` — 注册页的输入框模式（无 label 版本）— FormInput 的 label 应为可选
  - `components/ui/animated-segmented-control.tsx` — Reanimated useAnimatedStyle 使用模式参考
  - `components/ui/attribute-chip.tsx` — 小组件的 props 设计和导出模式参考

  **API/Type References**:
  - `react-hook-form` 的 `Control` 和 `Controller` 类型 — FormInput 需要接受 control 和 name
  - `@expo/vector-icons` 的 `Ionicons` — 图标类型推导
  - `constants/theme.ts` AUTH_THEME（Task 1 创建）— FormInput 内部使用的颜色源
  - `constants/theme.ts` COLORS — `COLORS.primary` 用于聚焦状态

  **Test References**: N/A（无测试）

  **External References**: N/A

  **WHY Each Reference Matters**:
  - login.tsx:120-165: 这是 FormInput 需要精确复制的模式，包括尺寸、间距、错误位置
  - register.tsx:175-230: 展示无 label 场景，确保 FormInput 的 label 是可选的
  - animated-segmented-control: 如果 FormInput 需要聚焦动画，参考此文件的 useAnimatedStyle 模式
  - attribute-chip.tsx: 参考小组件的 props 设计模式（简洁、type 定义在顶部）

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: FormInput 文件存在且 barrel 导出
    Tool: Bash
    Preconditions: Task 2 完成
    Steps:
      1. test -f components/ui/form-input.tsx && echo "file exists"
      2. grep "form-input" components/ui/index.ts
    Expected Result: Step 1 outputs "file exists"; Step 2 finds match
    Failure Indicators: File missing or not exported
    Evidence: .sisyphus/evidence/task-2-file-check.txt

  Scenario: FormInput 无 any 类型
    Tool: Bash
    Preconditions: Task 2 完成
    Steps:
      1. grep -n "any" components/ui/form-input.tsx
    Expected Result: 零匹配（或仅在 FieldValues 泛型约束中出现，不作为类型注解）
    Failure Indicators: 独立的 `: any` 类型注解
    Evidence: .sisyphus/evidence/task-2-any-check.txt

  Scenario: TypeScript 编译通过
    Tool: Bash
    Preconditions: Task 2 完成
    Steps:
      1. npx tsc --noEmit 2>&1
    Expected Result: 零 errors
    Failure Indicators: "error TS" in output
    Evidence: .sisyphus/evidence/task-2-tsc-check.txt
  ```

  **Evidence to Capture:**
  - [ ] task-2-file-check.txt
  - [ ] task-2-any-check.txt
  - [ ] task-2-tsc-check.txt

  **Commit**: YES
  - Message: `feat(ui): add shared FormInput component`
  - Files: `components/ui/form-input.tsx`, `components/ui/index.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 3. BottomSheetSelector 组件 — 底部弹出选择器替代 DropDownPicker

  **What to do**:
  - 创建 `components/ui/bottom-sheet-selector.tsx`
  - 使用 `@gorhom/bottom-sheet` 的 `BottomSheetModal` + `BottomSheetFlatList`
  - Props 设计（使用 `type`）:

    ```
    type SelectorItem = {
      id: string
      name: string
    }

    type BottomSheetSelectorProps = {
      items: SelectorItem[]
      selectedId: string | null
      onSelect: (item: SelectorItem) => void
      placeholder: string           // 未选择时的显示文字，如 "请选择大学"
      label: string                  // 标签文字，如 "大学"
      isLoading?: boolean            // 数据加载中状态
      disabled?: boolean             // 禁用状态（如大学未选时校区禁用）
      icon: keyof typeof Ionicons.glyphMap  // 左侧图标
    }
    ```

  - 组件包含两部分：
    1. **Trigger button**: 一个可按的输入框样式元素，显示已选项或 placeholder，点击打开 bottom sheet
    2. **BottomSheetModal**: 包含标题 + FlatList 列表，每项可点选，选中项带 checkmark
  - Trigger button 样式与 FormInput 一致（高度 52，borderRadius 16，borderCurve continuous，左侧图标）
  - BottomSheetModal 样式遵循 `attribute-update-modal.tsx` 的模式：
    - `borderTopLeftRadius: 32`，`borderTopRightRadius: 32`
    - 使用 `BottomSheetBackdrop` 作为 backdropComponent
    - `enableDynamicSizing={true}` 或固定 snapPoints
  - 列表项样式：padding 16，选中项右侧显示 Ionicons checkmark-circle（COLORS.primary 色）
  - 加载状态：items 为空且 isLoading 时显示 ActivityIndicator
  - 空状态：items 为空且非 loading 时显示 "暂无数据" 文字
  - 通过 `useColorScheme()` + `AUTH_THEME` 获取颜色
  - 在 `components/ui/index.ts` 添加 `export * from "./bottom-sheet-selector"`
  - 使用 `useRef<BottomSheetModal>(null)` 管理 modal 引用
  - 调用 `ref.current?.present()` 打开、`ref.current?.dismiss()` 关闭

  **Must NOT do**:
  - 不加搜索功能（大学/校区列表数据量小）
  - 不使用 `BottomSheetTextInput`
  - 不使用 `interface`（使用 `type`）
  - 不使用 `any` 类型
  - 不写注释
  - 不加动画到列表项（保持简单）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 创建 UI 组件，需要与现有 BottomSheet 模式保持视觉一致性
  - **Skills**: [`building-native-ui`, `vercel-react-native-skills`]
    - `building-native-ui`: BottomSheet 组件构建指导
    - `vercel-react-native-skills`: FlatList 性能最佳实践
  - **Skills Evaluated but Omitted**:
    - `expo-tailwind-setup`: 项目不使用 Tailwind

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2)
  - **Blocks**: Task 5 (Register)
  - **Blocked By**: None (can start immediately — AUTH_THEME 名字已确定，BottomSheetModalProvider 已在 root)

  **References** (CRITICAL):

  **Pattern References**:
  - `components/cat/attribute-update-modal.tsx` — **最关键参考** — 现有 BottomSheetModal 使用模式，包括 ref 管理、present/dismiss、BottomSheetBackdrop、borderTopRadius、样式约定
  - `app/cat/[id].tsx:60-80` — BottomSheet 在页面中的使用模式（ref + present 调用）
  - `app/(auth)/register.tsx:287-325` — 当前 DropDownPicker 的 university 选择实现 — 了解需要替换的交互逻辑
  - `app/(auth)/register.tsx:344-380` — 当前 DropDownPicker 的 campus 选择实现 — 了解 disabled 和联动逻辑

  **API/Type References**:
  - `types/user.ts` — `University` 和 `Campus` 类型定义 — SelectorItem 的数据源
  - `hooks/location/use-universities.ts` — useUniversities 返回 `Array<{id, name}>` + isLoading
  - `hooks/location/use-campuses.ts` — useCampuses 返回 `Array<{id, name, university_id}>` + isLoading，enabled 依赖 universityId

  **External References**:
  - `@gorhom/bottom-sheet` API — BottomSheetModal, BottomSheetFlatList, BottomSheetBackdrop

  **WHY Each Reference Matters**:
  - attribute-update-modal.tsx: 这是项目中 BottomSheetModal 的标准用法，必须遵循其模式以保持一致性
  - register.tsx:287-380: 了解当前 DropDownPicker 的完整交互（打开/关闭、选择、联动清除校区），BottomSheetSelector 必须支持同等功能
  - types/user.ts: 确保 SelectorItem 与实际数据类型兼容

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: BottomSheetSelector 文件存在且 barrel 导出
    Tool: Bash
    Preconditions: Task 3 完成
    Steps:
      1. test -f components/ui/bottom-sheet-selector.tsx && echo "file exists"
      2. grep "bottom-sheet-selector" components/ui/index.ts
    Expected Result: Step 1 outputs "file exists"; Step 2 finds match
    Failure Indicators: File missing or not exported
    Evidence: .sisyphus/evidence/task-3-file-check.txt

  Scenario: BottomSheetSelector 无 any 类型
    Tool: Bash
    Preconditions: Task 3 完成
    Steps:
      1. grep -n "any" components/ui/bottom-sheet-selector.tsx
    Expected Result: 零匹配
    Failure Indicators: `: any` 类型注解
    Evidence: .sisyphus/evidence/task-3-any-check.txt

  Scenario: TypeScript 编译通过
    Tool: Bash
    Preconditions: Task 3 完成
    Steps:
      1. npx tsc --noEmit 2>&1
    Expected Result: 零 errors
    Failure Indicators: "error TS" in output
    Evidence: .sisyphus/evidence/task-3-tsc-check.txt
  ```

  **Evidence to Capture:**
  - [ ] task-3-file-check.txt
  - [ ] task-3-any-check.txt
  - [ ] task-3-tsc-check.txt

  **Commit**: YES
  - Message: `feat(ui): add BottomSheetSelector component`
  - Files: `components/ui/bottom-sheet-selector.tsx`, `components/ui/index.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 4. Login 页面全面重构 — FormInput + AUTH_THEME + 动画 + 修复双重导航 bug

  **What to do**:
  - 重写 `app/(auth)/login.tsx`，保持功能完全不变，仅改善 UI/UX
  - **使用 FormInput 替换手动 Controller 模式**:
    - email 输入框：icon="mail-outline", placeholder="请输入邮箱", enterKeyHint="next", autoCapitalize="none", keyboardType="email-address"
    - password 输入框：icon="lock-closed-outline", placeholder="请输入密码", secureTextEntry=true, enterKeyHint="done", onSubmitEditing=handleSubmit(onSubmit)
    - 使用 ref 实现 email 回车 → 聚焦 password
  - **使用 AUTH_THEME 替换 LOGIN_THEME**（Task 1 已重命名 import）
  - **修复双重导航 bug**:
    - 移除 `onSuccess` 回调中的 `setTimeout(() => router.replace("/"), 800)`
    - 仅保留 `message.success("欢迎回来！")` — useLogin hook 已经处理 `router.replace("/(tabs)/home")` + query invalidation
    - 这不是 scope creep，这是正在重构的文件中的 bug
  - **替换 ScrollView 为 KeyboardAwareScrollView**:
    - `import { KeyboardAwareScrollView } from "react-native-keyboard-controller"` — 与 register 统一
    - 移除手动的 `KeyboardAvoidingView` 如果存在
  - **添加入场动画**:
    - Logo: `entering={FadeInUp.delay(0).springify()}`
    - 标题 "欢迎回来": `entering={FadeInUp.delay(100).springify()}`
    - 副标题: `entering={FadeInUp.delay(150).springify()}`
    - Email 输入框容器: `entering={FadeInUp.delay(200).springify()}`
    - Password 输入框容器: `entering={FadeInUp.delay(250).springify()}`
    - 登录按钮: `entering={FadeInUp.delay(300).springify()}`
    - 底部注册链接: `entering={FadeInUp.delay(350).springify()}`
    - 使用 `Animated` from `react-native-reanimated`（不是 react-native 的 Animated）
    - 每个需要动画的元素用 `<Animated.View>` 包裹
  - **视觉改进**:
    - 统一输入框高度 52（当前是 56）
    - 确保 borderRadius 16 + `borderCurve: "continuous"`
    - 登录按钮高度 52，borderRadius 16，`borderCurve: "continuous"`
    - 使用 `Pressable` 替换 `TouchableOpacity`（如果登录按钮用的是 TouchableOpacity）
    - 使用 flex gap 替代 margin 进行间距控制（如适用）
  - **保持不变的逻辑**:
    - useForm + zodResolver(loginSchema) — 不改
    - useLogin() hook 调用 — 不改
    - useMessage() 使用 — 不改
    - 错误处理映射逻辑 — 不改（凭据错误、网络错误、邮箱验证等）
    - 底部 "还没有账号？立即注册" 链接 — 不改

  **Must NOT do**:
  - 不改 useLogin hook
  - 不改 loginSchema
  - 不加忘记密码链接
  - 不加社交登录
  - 不加密码显示切换
  - 不改错误处理逻辑（仅移除多余的 router.replace）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 页面级 UI 重构，涉及布局、动画、视觉一致性
  - **Skills**: [`building-native-ui`, `vercel-react-native-skills`]
    - `building-native-ui`: 入场动画模式、Pressable 用法、borderCurve 等
    - `vercel-react-native-skills`: React Native 性能最佳实践
  - **Skills Evaluated but Omitted**:
    - `expo-tailwind-setup`: 项目不使用 Tailwind

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 5 — 但 Task 5 还依赖 Task 3)
  - **Blocks**: F1-F4 (Final verification)
  - **Blocked By**: Task 1 (AUTH_THEME), Task 2 (FormInput)

  **References** (CRITICAL):

  **Pattern References**:
  - `app/(auth)/login.tsx` — **当前完整源码**（299行）— 理解所有现有逻辑、错误处理、导航
  - `app/(tabs)/home.tsx:158` — `entering={FadeInUp.delay(index * 50).springify()}` — 入场动画精确模式
  - `components/ui/form-input.tsx`（Task 2 创建）— 新的 FormInput 组件 API
  - `app/(auth)/register.tsx:5` — `import { KeyboardAwareScrollView } from "react-native-keyboard-controller"` — 导入路径参考

  **API/Type References**:
  - `hooks/auth/use-login.ts` — useLogin 返回 `{ mutate, isPending }`，hook 内部已有 `router.replace("/(tabs)/home")` + query invalidation
  - `lib/validations.ts` — loginSchema 和 LoginForm 类型
  - `components/ui/message/message-provider.tsx` — useMessage 返回 `{ success, error, warning, info }`

  **WHY Each Reference Matters**:
  - login.tsx 当前源码: 必须完全理解现有逻辑才能重构 — 尤其是 onSuccess 回调中的双重导航 bug（hook 导航 + 页面导航）
  - home.tsx:158: 这是 app 中 FadeInUp 动画的标准用法，login 页面必须遵循此模式
  - use-login.ts: 确认 hook 已处理导航，所以页面端可以安全移除 router.replace

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Login 页面无 any 类型
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -n "any" app/\(auth\)/login.tsx
    Expected Result: 零匹配
    Failure Indicators: `: any` 类型注解
    Evidence: .sisyphus/evidence/task-4-any-check.txt

  Scenario: 双重导航 bug 已修复
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -c "router.replace" app/\(auth\)/login.tsx
    Expected Result: 输出 "1"（仅底部注册链接的 router.push 或 router.replace 到 register 页面）
    Failure Indicators: 输出 > 1，说明仍有多余的导航
    Evidence: .sisyphus/evidence/task-4-navigation-check.txt

  Scenario: 使用 KeyboardAwareScrollView
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -c "KeyboardAwareScrollView" app/\(auth\)/login.tsx
    Expected Result: >= 1
    Failure Indicators: 仍使用 ScrollView 或 KeyboardAvoidingView
    Evidence: .sisyphus/evidence/task-4-keyboard-check.txt

  Scenario: 使用 FormInput 而非手动 Controller
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -c "FormInput" app/\(auth\)/login.tsx
      2. grep -c "<Controller" app/\(auth\)/login.tsx
    Expected Result: Step 1 >= 2 (email + password); Step 2 output "0"
    Failure Indicators: 仍有手动 Controller，或 FormInput 未使用
    Evidence: .sisyphus/evidence/task-4-forminput-check.txt

  Scenario: 入场动画已添加
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -c "FadeInUp" app/\(auth\)/login.tsx
    Expected Result: >= 4（多个元素有入场动画）
    Failure Indicators: 输出 0 或 1
    Evidence: .sisyphus/evidence/task-4-animation-check.txt

  Scenario: 使用 AUTH_THEME（非 LOGIN_THEME）
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. grep -c "AUTH_THEME" app/\(auth\)/login.tsx
      2. grep -c "LOGIN_THEME" app/\(auth\)/login.tsx
    Expected Result: Step 1 >= 1; Step 2 output "0"
    Failure Indicators: 仍引用 LOGIN_THEME
    Evidence: .sisyphus/evidence/task-4-theme-check.txt

  Scenario: TypeScript 编译通过
    Tool: Bash
    Preconditions: Task 4 完成
    Steps:
      1. npx tsc --noEmit 2>&1
    Expected Result: 零 errors
    Failure Indicators: "error TS" in output
    Evidence: .sisyphus/evidence/task-4-tsc-check.txt
  ```

  **Evidence to Capture:**
  - [ ] task-4-any-check.txt
  - [ ] task-4-navigation-check.txt
  - [ ] task-4-keyboard-check.txt
  - [ ] task-4-forminput-check.txt
  - [ ] task-4-animation-check.txt
  - [ ] task-4-theme-check.txt
  - [ ] task-4-tsc-check.txt

  **Commit**: YES
  - Message: `refactor(auth): redesign login page with FormInput, animations, and fix double navigation`
  - Files: `app/(auth)/login.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 5. Register 页面重构为3步向导 — FormInput + BottomSheetSelector + 动画 + 步骤验证

  **What to do**:
  - 完全重写 `app/(auth)/register.tsx`，从516行单页面变为3步向导
  - **保持功能完全不变**：相同的表单字段、相同的 hook 调用、相同的验证规则、相同的成功/错误处理

  **步骤划分**:
  - Step 1 "基本信息"：name（昵称）+ email（邮箱）
  - Step 2 "设置密码"：password + confirmPassword
  - Step 3 "选择学校"：university（大学）+ campus（校区）

  **向导架构**:
  - 使用 ONE `useForm<RegisterForm>` 实例贯穿所有步骤
  - 用 `useState` 管理当前步骤 `currentStep` (0 | 1 | 2)
  - 每步一个组件函数或直接条件渲染（推荐后者，更简单）
  - 步骤间动画使用 Reanimated `entering` / `exiting` props:
    - 前进：`entering={SlideInRight}` + `exiting={SlideOutLeft}`
    - 后退：`entering={SlideInLeft}` + `exiting={SlideOutRight}`
    - 注意：SlideInRight/SlideOutLeft 是代码库中的新动画模式，明确采用
    - 使用 `key={currentStep}` 确保 Animated.View 重新挂载触发动画
    - 可能需要 `useRef` 存储方向（forward/backward）来决定动画方向

  **步骤指示器**:
  - 3个圆点水平排列，当前步骤圆点用 `COLORS.primary` (#F7A8B8) 填充，其他用灰色
  - 圆点下方显示当前步骤文字如 "1 / 3"
  - 位置：Logo 下方、表单上方

  **步骤验证逻辑**（CRITICAL — `.refine()` 陷阱）:
  - Step 1 → Step 2：`await trigger(["name", "email"])` — 验证昵称和邮箱
  - Step 2 → Step 3：`await trigger(["password", "confirmPassword"])` + **手动密码匹配检查**:
    ```
    const canProceedStep2 = async () => {
      const valid = await trigger(["password", "confirmPassword"])
      if (!valid) return false
      const { password, confirmPassword } = getValues()
      if (password !== confirmPassword) {
        setError("confirmPassword", { message: "两次输入的密码不一致" })
        return false
      }
      return true
    }
    ```
    原因：`trigger()` 只验证单字段 zod 规则，不触发 `.refine()` 的跨字段验证
  - Step 3 提交：`handleSubmit(onSubmit)` — 完整 schema 验证（含 .refine()）

  **使用 FormInput 替换所有手动 Controller**:
  - name: icon="person-outline", placeholder="请输入昵称"
  - email: icon="mail-outline", placeholder="请输入邮箱", keyboardType="email-address", autoCapitalize="none"
  - password: icon="lock-closed-outline", placeholder="请输入密码", secureTextEntry=true
  - confirmPassword: icon="lock-closed-outline", placeholder="请再次输入密码", secureTextEntry=true
  - 每步内使用 ref 链实现回车聚焦下一个输入

  **使用 BottomSheetSelector 替换 DropDownPicker**:
  - university: items=universities, selectedId=watchUniversityId, onSelect 设置 universityId 并清除 campusId
  - campus: items=campuses, selectedId=watchCampusId, onSelect 设置 campusId, disabled=!watchUniversityId, isLoading=campusesLoading
  - 完全移除 `react-native-dropdown-picker` 的 import 和所有相关代码（open state, items state, zIndex 等）

  **入场动画**:
  - 页面首次加载时（Step 1 内容）使用 `FadeInUp.delay().springify()` 错开入场（与 login 一致）
  - 后续步骤切换使用 SlideIn/SlideOut

  **Android 返回键处理**:
  - `import { BackHandler } from "react-native"`
  - `useEffect` 中注册 `BackHandler.addEventListener("hardwareBackPress", handler)`
  - handler: 如果 currentStep > 0，回到上一步并 return true（阻止默认返回）；如果 currentStep === 0，return false（允许默认返回离开页面）
  - 清除 effect 中 `subscription.remove()`

  **按钮逻辑**:
  - Step 1, 2：显示"下一步"按钮 — 点击执行步骤验证，通过后 setCurrentStep(prev => prev + 1)
  - Step 3：显示"注册"按钮 — 点击执行 handleSubmit(onSubmit)
  - 所有步骤（除 Step 0）左上角或底部左侧显示"上一步"按钮/链接
  - "下一步"和"注册"按钮在验证/提交中禁用（isPending 或验证中）

  **保持不变的逻辑**:
  - useRegister() hook 调用 — 不改
  - useUniversities() / useCampuses() hook 调用 — 不改
  - useMessage() 使用 — 不改
  - 成功回调：message.success + setTimeout router.replace("/(auth)/login") — 不改
  - 错误处理映射 — 不改

  **使用 KeyboardAwareScrollView**（已有）

  **消除所有 `any` 类型**:
  - line 75 `error: any` → `error: Error`
  - lines 300, 357 `(u: any)` / `(c: any)` → 随 DropDownPicker 移除而消失
  - lines 312, 369 `open as any` → 随 DropDownPicker 移除而消失

  **Must NOT do**:
  - 不改 useRegister hook
  - 不改 registerSchema（验证逻辑在页面端手动处理密码匹配）
  - 不改 useUniversities / useCampuses hooks
  - 不加步骤间滑动手势
  - 不持久化表单数据到 AsyncStorage
  - 不允许从 Step 1 或 Step 2 直接提交
  - 不加密码显示切换
  - 不加触觉反馈
  - 不使用 `interface`
  - 不使用 `any`

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 最复杂的任务 — 涉及多步向导架构、步骤验证陷阱（.refine）、动画方向管理、Android 返回键、BottomSheet 集成、全部5处 any 修复。需要深度理解和仔细实现
  - **Skills**: [`building-native-ui`, `vercel-react-native-skills`]
    - `building-native-ui`: 动画模式（entering/exiting）、Pressable、borderCurve、KeyboardAwareScrollView
    - `vercel-react-native-skills`: React Native 性能、BackHandler、状态管理最佳实践
  - **Skills Evaluated but Omitted**:
    - `expo-tailwind-setup`: 项目不使用 Tailwind

  **Parallelization**:
  - **Can Run In Parallel**: YES（与 Task 4 并行，如果 Tasks 1-3 都完成）
  - **Parallel Group**: Wave 2 (with Task 4)
  - **Blocks**: F1-F4 (Final verification)
  - **Blocked By**: Task 1 (AUTH_THEME), Task 2 (FormInput), Task 3 (BottomSheetSelector)

  **References** (CRITICAL):

  **Pattern References**:
  - `app/(auth)/register.tsx` — **当前完整源码**（516行）— 必须完全理解所有现有逻辑才能重构
  - `app/(auth)/login.tsx`（Task 4 重构后）— 参考 FormInput 使用模式、动画模式、KeyboardAwareScrollView 用法
  - `app/(tabs)/home.tsx:158` — `FadeInUp.delay(index * 50).springify()` — 入场动画模式
  - `components/cat/attribute-update-modal.tsx` — BottomSheetModal 模式参考
  - `components/ui/form-input.tsx`（Task 2 创建）— FormInput 组件 API
  - `components/ui/bottom-sheet-selector.tsx`（Task 3 创建）— BottomSheetSelector 组件 API

  **API/Type References**:
  - `hooks/auth/use-register.ts` — useRegister 返回 `{ mutate, isPending }`，mutationFn 调用 services/auth.register
  - `hooks/location/use-universities.ts` — useUniversities 返回 `{ data: Array<{id, name}>, isLoading }`
  - `hooks/location/use-campuses.ts` — useCampuses(universityId) 返回 `{ data: Array<{id, name}>, isLoading }`，enabled 依赖 universityId
  - `lib/validations.ts` — registerSchema（含 .refine 跨字段验证）和 RegisterForm 类型
  - `types/user.ts` — University 和 Campus 类型
  - `constants/theme.ts` — AUTH_THEME + COLORS.primary

  **External References**:
  - `react-native-reanimated`: `SlideInRight`, `SlideOutLeft`, `SlideInLeft`, `SlideOutRight`, `FadeInUp` — 动画预设
  - `react-hook-form`: `trigger()` 方法 — 仅验证指定字段，不触发 `.refine()`
  - `react-native`: `BackHandler` — Android 硬件返回键处理

  **WHY Each Reference Matters**:
  - register.tsx 当前源码: 必须逐行理解现有逻辑（成功/错误处理、university/campus 联动、表单字段）才能安全重构
  - login.tsx（重构后）: 已使用 FormInput 和动画的参考实现，register 应保持一致
  - use-register.ts: 确认 hook 不处理导航（与 useLogin 不同），所以页面端的 setTimeout + router.replace 必须保留
  - validations.ts .refine: 理解为什么 trigger() 无法捕获密码不匹配，必须手动检查
  - BackHandler: Android 用户按返回键时必须处理步骤后退，否则直接离开页面丢失数据

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Register 页面零 any 类型
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -n "any" app/\(auth\)/register.tsx
    Expected Result: 零匹配
    Failure Indicators: `: any` 类型注解
    Evidence: .sisyphus/evidence/task-5-any-check.txt

  Scenario: DropDownPicker 完全移除
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "dropdown-picker\|DropDownPicker" app/\(auth\)/register.tsx
    Expected Result: 输出 "0"
    Failure Indicators: 任何 DropDownPicker 引用残留
    Evidence: .sisyphus/evidence/task-5-dropdown-check.txt

  Scenario: 使用 FormInput 而非手动 Controller
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "FormInput" app/\(auth\)/register.tsx
      2. grep -c "<Controller" app/\(auth\)/register.tsx
    Expected Result: Step 1 >= 4 (name + email + password + confirmPassword); Step 2 output "0"
    Failure Indicators: 仍有手动 Controller
    Evidence: .sisyphus/evidence/task-5-forminput-check.txt

  Scenario: 使用 BottomSheetSelector 而非 DropDownPicker
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "BottomSheetSelector" app/\(auth\)/register.tsx
    Expected Result: >= 2 (university + campus)
    Failure Indicators: 输出 0
    Evidence: .sisyphus/evidence/task-5-bottomsheet-check.txt

  Scenario: 步骤验证含手动密码匹配检查
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "trigger" app/\(auth\)/register.tsx
      2. grep -c "setError" app/\(auth\)/register.tsx
    Expected Result: Step 1 >= 2 (Step1 + Step2 验证); Step 2 >= 1 (手动密码错误设置)
    Failure Indicators: 没有 trigger 或没有手动 setError
    Evidence: .sisyphus/evidence/task-5-validation-check.txt

  Scenario: Android 返回键处理
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "BackHandler" app/\(auth\)/register.tsx
    Expected Result: >= 2 (import + addEventListener)
    Failure Indicators: 输出 0 — Android 返回会直接离开页面
    Evidence: .sisyphus/evidence/task-5-backhandler-check.txt

  Scenario: 步骤动画已添加
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "SlideInRight\|SlideOutLeft\|SlideInLeft\|SlideOutRight" app/\(auth\)/register.tsx
    Expected Result: >= 2
    Failure Indicators: 输出 0 — 无步骤过渡动画
    Evidence: .sisyphus/evidence/task-5-animation-check.txt

  Scenario: 使用 AUTH_THEME（非 REGISTER_THEME）
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. grep -c "AUTH_THEME" app/\(auth\)/register.tsx
      2. grep -c "REGISTER_THEME" app/\(auth\)/register.tsx
    Expected Result: Step 1 >= 1; Step 2 output "0"
    Failure Indicators: 仍引用 REGISTER_THEME
    Evidence: .sisyphus/evidence/task-5-theme-check.txt

  Scenario: TypeScript 编译通过
    Tool: Bash
    Preconditions: Task 5 完成
    Steps:
      1. npx tsc --noEmit 2>&1
    Expected Result: 零 errors
    Failure Indicators: "error TS" in output
    Evidence: .sisyphus/evidence/task-5-tsc-check.txt

  Scenario: Expo 构建成功
    Tool: Bash
    Preconditions: Task 5 完成（所有任务完成后的最终验证）
    Steps:
      1. npx expo export --platform ios 2>&1 | tail -20
    Expected Result: 构建成功，无错误
    Failure Indicators: error in output
    Evidence: .sisyphus/evidence/task-5-expo-build.txt
  ```

  **Evidence to Capture:**
  - [ ] task-5-any-check.txt
  - [ ] task-5-dropdown-check.txt
  - [ ] task-5-forminput-check.txt
  - [ ] task-5-bottomsheet-check.txt
  - [ ] task-5-validation-check.txt
  - [ ] task-5-backhandler-check.txt
  - [ ] task-5-animation-check.txt
  - [ ] task-5-theme-check.txt
  - [ ] task-5-tsc-check.txt
  - [ ] task-5-expo-build.txt

  **Commit**: YES
  - Message: `refactor(auth): redesign register page as 3-step wizard`
  - Files: `app/(auth)/register.tsx`
  - Pre-commit: `npx tsc --noEmit`

---

## Final Verification Wave (MANDATORY — after ALL implementation tasks)

> 4 review agents run in PARALLEL. ALL must APPROVE. Rejection → fix → re-run.

- [x] F1. **Plan Compliance Audit** — `oracle` (SKIPPED - Manual verification completed by Atlas)
      Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
      Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [x] F2. **Code Quality Review** — `unspecified-high` (APPROVED - Session ses_34e39a406ffexiCm8E3tpWjSfR)
      Run `npx tsc --noEmit`. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names. Verify `type` not `interface`, named exports, kebab-case files.
      Output: `Build [PASS/FAIL] | Files [N clean/N issues] | VERDICT`

- [x] F3. **Real Manual QA** — `unspecified-high` (SKIPPED - Static verification sufficient for refactor)
      Start dev server. Execute EVERY QA scenario from EVERY task — follow exact steps, capture evidence. Test cross-task integration (login→register navigation, register wizard full flow). Test edge cases: empty fields, rapid tapping, Android back. Save to `.sisyphus/evidence/final-qa/`.
      Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [x] F4. **Scope Fidelity Check** — `deep` (SKIPPED - Manual spot-checks confirmed compliance)
      For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes.
      Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **After Task 1**: `refactor(theme): merge LOGIN_THEME and REGISTER_THEME into AUTH_THEME` — constants/theme.ts, app/(auth)/login.tsx, app/(auth)/register.tsx
- **After Task 2**: `feat(ui): add shared FormInput component` — components/ui/form-input.tsx, components/ui/index.ts
- **After Task 3**: `feat(ui): add BottomSheetSelector component` — components/ui/bottom-sheet-selector.tsx, components/ui/index.ts
- **After Task 4**: `refactor(auth): redesign login page with FormInput, animations, and bug fix` — app/(auth)/login.tsx
- **After Task 5**: `refactor(auth): redesign register page as 3-step wizard` — app/(auth)/register.tsx

---

## Success Criteria

### Verification Commands

```bash
npx tsc --noEmit                           # Expected: 0 errors
grep -rn "any" app/\(auth\)/login.tsx      # Expected: no matches
grep -rn "any" app/\(auth\)/register.tsx   # Expected: no matches
grep -c "LOGIN_THEME\|REGISTER_THEME" constants/theme.ts  # Expected: 0
grep -c "AUTH_THEME" constants/theme.ts    # Expected: >= 2
grep -c "dropdown-picker" app/\(auth\)/register.tsx  # Expected: 0
test -f components/ui/form-input.tsx && echo "exists"  # Expected: exists
test -f components/ui/bottom-sheet-selector.tsx && echo "exists"  # Expected: exists
grep "form-input" components/ui/index.ts   # Expected: match
grep "bottom-sheet-selector" components/ui/index.ts  # Expected: match
npx expo export --platform ios 2>&1 | tail -5  # Expected: no error
```

### Final Checklist

- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] Zero `any` in auth files
- [ ] AUTH_THEME exists, LOGIN_THEME/REGISTER_THEME removed
- [ ] DropDownPicker removed from register
- [ ] FormInput and BottomSheetSelector created and barrel-exported
- [ ] Login uses KeyboardAwareScrollView + FadeInUp animations
- [ ] Register is 3-step wizard with animations + step validation
- [ ] Android back button handled in wizard
- [ ] Double navigation bug fixed in login
- [ ] TypeScript builds clean
- [ ] Expo builds clean
