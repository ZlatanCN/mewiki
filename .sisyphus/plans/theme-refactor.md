# 主题系统架构重构

## TL;DR

> **Quick Summary**: 彻底重构主题系统，从"三重真相源+命令式副作用"架构迁移到"单一真相源+纯推导+Context广播"的 React 最佳实践模式。
>
> **Deliverables**:
>
> - ThemeProvider + useTheme() hook 统一主题消费
> - React Navigation ThemeProvider 集成
> - 25+ 组件迁移到新 API
> - 删除所有 Appearance.setColorScheme() 调用
> - 主题常量类型安全整合
>
> **Estimated Effort**: Medium
> **Parallel Execution**: YES - 3 waves
> **Critical Path**: Task 1 → Task 2 → Task 3 → Task 4-8 (parallel) → Task 9

---

## Context

### Original Request

用户要求彻底重构主题切换系统（系统/深色/浅色），不打补丁，采用最佳实践。

### Current Architecture Problems

1. **三重真相源**: Zustand store、Appearance API、各组件 useColorScheme() 各自为政
2. **循环依赖**: setTheme() → Appearance.setColorScheme() → useColorScheme() 读回
3. **命令式副作用**: 破坏 React 确定性渲染
4. **重复逻辑**: 25+ 组件各自 `colorScheme === "dark" ? THEME.dark : THEME.light`
5. **类型不安全**: 842 行主题常量散落，无统一类型约束

### Target Architecture

```
用户偏好 (zustand, 持久化: "system" | "light" | "dark")
    +
系统观测 (useColorScheme(): "light" | "dark" | null)
    ↓
ThemeProvider (纯函数推导最终主题对象)
    ↓
React Context 广播 (单一真相源)
    ↓
所有组件订阅 useTheme() (直接拿计算好的主题对象)
```

### Research Findings

- **Expo 官方**: useColorScheme() + app.json `userInterfaceStyle: "automatic"`
- **React Navigation 官方**: ThemeProvider + DarkTheme/DefaultTheme 包装导航
- **最佳实践**: 不使用 Appearance.setColorScheme()，纯 Context 广播

---

## Work Objectives

### Core Objective

建立单向数据流的主题系统：偏好 + 系统观测 → 纯计算 → Context 广播 → 组件消费

### Concrete Deliverables

- `contexts/theme-context.tsx` - ThemeProvider + useTheme hook
- `constants/theme.ts` - 重构为类型安全的统一结构
- 25+ 组件迁移到 useTheme()
- 删除 `hooks/user/use-theme-listener.ts`
- 更新 `app/_layout.tsx` 集成新 Provider

### Definition of Done

- [ ] `pnpm tsc --noEmit` 无错误
- [ ] `pnpm lint` 无错误
- [ ] 主题切换：系统/深色/浅色 三种模式均可正常工作
- [ ] 切换无闪烁、无延迟
- [ ] 零 `Appearance.setColorScheme()` 调用
- [ ] 冷启动无主题闪烁（SplashScreen 等待 zustand 水合）
- [ ] StatusBar 颜色与当前主题匹配
- [ ] React Navigation 组件（Stack header、Tab bar）颜色正确
- [ ] 系统主题切换时 "system" 模式正确响应

### Must Have

- 单一真相源：所有组件从同一个 Context 读取主题
- 纯推导：最终主题 = f(偏好, 系统观测)，无副作用
- 类型安全：主题对象有完整 TypeScript 类型
- 向后兼容：主题颜色值保持不变

### Must NOT Have (Guardrails)

- ❌ 不使用 Appearance.setColorScheme() - 这是测试 API，不是生产用的状态管理
- ❌ 不在组件内重复判断 colorScheme === "dark" - 集中在 Provider 一次完成
- ❌ 不引入新依赖 - 用现有的 zustand + React Context
- ❌ 不改变主题颜色值 - 只改架构，不改设计
- ❌ 不过度抽象 - 简单直接的 Provider 模式
- ❌ ThemeProvider 内部禁止任何副作用（setColorScheme, imperative StatusBar 调用等）
- ❌ 不重命名现有主题常量（AUTH_THEME → authTheme 等）
- ❌ 不合并/拆分现有主题常量文件结构
- ❌ 不在此次重构中重新设计颜色 token 语义
- ❌ 不实现主题切换动画 - 接受瞬时切换（原生行为）
- ❌ 不将 BottomSheet 样式纳入 ThemeContext - 保持现有模式

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision

- **Infrastructure exists**: NO (项目无测试框架)
- **Automated tests**: None
- **Agent-Executed QA**: PRIMARY verification method

### QA Policy

Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **TypeScript**: `pnpm tsc --noEmit` 验证类型
- **Lint**: `pnpm lint` 验证代码规范
- **Runtime**: 启动 app 验证主题切换功能

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation - 顺序执行):
├── Task 1: 创建 ThemeProvider + useTheme hook [quick]
├── Task 2: 重构主题常量为类型安全结构 [quick]
└── Task 3: 集成 Provider 到 _layout.tsx [quick]

Wave 2 (Migration - 最大并行):
├── Task 4: 迁移 app/ 目录组件 (3 files) [quick]
├── Task 5: 迁移 components/ui/ 组件 (4 files) [quick]
├── Task 6: 迁移 components/cat/ 组件 (10 files) [quick]
├── Task 7: 迁移 components/comment/ 组件 (3 files) [quick]
└── Task 8: 迁移 components/user/ 组件 (3 files) [quick]

Wave 3 (Cleanup + Verification):
└── Task 9: 删除旧代码 + 最终验证 [quick]

Wave FINAL (Independent Review - 4 parallel):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Runtime QA - 主题切换测试 (unspecified-high)
└── Task F4: Scope fidelity check (deep)
```

### Dependency Matrix

| Task  | Depends On | Blocks |
| ----- | ---------- | ------ |
| 1     | -          | 2, 3   |
| 2     | 1          | 3, 4-8 |
| 3     | 1, 2       | 4-8    |
| 4-8   | 3          | 9      |
| 9     | 4-8        | F1-F4  |
| F1-F4 | 9          | -      |

### Agent Dispatch Summary

- **Wave 1**: 3 tasks → `quick` category
- **Wave 2**: 5 tasks → `quick` category (parallel)
- **Wave 3**: 1 task → `quick` category
- **Final**: 4 tasks → `oracle`, `unspecified-high`, `deep`

---

## TODOs

- [ ] 1. 创建 ThemeProvider + useTheme hook

  **What to do**:
  - 创建 `contexts/theme-context.tsx`
  - 定义 ThemeContextValue 类型：包含完整主题对象 + colorScheme + preference
  - 实现 ThemeProvider：
    - 从 zustand 读取用户偏好 (useThemeStore)
    - 从 React Native 读取系统主题 (useColorScheme)
    - 纯函数计算最终主题：`if (preference === "system") return systemScheme; else return preference;`
    - useMemo 优化，避免不必要的重渲染
  - **处理 zustand 水合竞态**：
    - 导出 `useThemeHydrated()` hook 检测水合状态
    - 使用 zustand persist 的 `onRehydrateStorage` 回调
    - 在 `_layout.tsx` 中，水合完成前保持 SplashScreen 显示
  - 导出 useTheme hook
  - 创建 `contexts/index.ts` 导出

  **Must NOT do**:
  - ❌ 不调用 Appearance.setColorScheme()
  - ❌ 不在 Provider 内部做任何副作用
  - ❌ 不引入新依赖

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (sequential)
  - **Blocks**: Task 2, 3
  - **Blocked By**: None

  **References**:
  - `stores/theme-store.ts` - 现有 zustand store，保持不变，只读取
  - `constants/theme.ts:1-100` - 现有主题结构，用于理解颜色值
  - React Navigation 官方模式：`ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}`

  **Acceptance Criteria**:
  - [ ] `contexts/theme-context.tsx` 文件创建
  - [ ] `contexts/index.ts` 导出 ThemeProvider, useTheme
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: TypeScript 类型检查通过
    Tool: Bash
    Steps:
      1. pnpm tsc --noEmit
    Expected Result: Exit code 0, no type errors
    Evidence: .sisyphus/evidence/task-1-typecheck.txt
  ```

  **Commit**: NO (groups with Task 2, 3)

- [ ] 2. 重构主题常量为类型安全结构

  **What to do**:
  - 重构 `constants/theme.ts`
  - 定义统一的 Theme 类型，包含所有组件需要的颜色
  - 创建 LIGHT_THEME 和 DARK_THEME 两个完整对象
  - 保持所有现有颜色值不变，只改结构
  - 删除各组件独立的 XXX_THEME 对象，整合到统一结构
  - 确保 dark 和 light 的键完全一致（TypeScript 约束）

  **Must NOT do**:
  - ❌ 不改变任何颜色值
  - ❌ 不删除任何现有颜色
  - ❌ 不引入新的颜色命名

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (after Task 1)
  - **Blocks**: Task 3, 4-8
  - **Blocked By**: Task 1

  **References**:
  - `constants/theme.ts` - 现有 842 行主题常量，需要整合
  - `contexts/theme-context.tsx` - Task 1 创建的 Context，需要匹配类型

  **Acceptance Criteria**:
  - [ ] Theme 类型定义完整
  - [ ] LIGHT_THEME 和 DARK_THEME 键一致
  - [ ] 所有颜色值保持不变
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: 主题类型一致性
    Tool: Bash
    Steps:
      1. pnpm tsc --noEmit
      2. 验证 LIGHT_THEME 和 DARK_THEME 类型相同
    Expected Result: Exit code 0
    Evidence: .sisyphus/evidence/task-2-typecheck.txt
  ```

  **Commit**: NO (groups with Task 1, 3)

- [ ] 3. 集成 ThemeProvider 到 \_layout.tsx

  **What to do**:
  - 修改 `app/_layout.tsx`
  - 导入 ThemeProvider, useThemeHydrated from `@/contexts`
  - 导入 ThemeProvider from `@react-navigation/native` (重命名为 NavigationThemeProvider)
  - 导入 DarkTheme, DefaultTheme from `@react-navigation/native`
  - **SplashScreen 水合等待逻辑**:

    ```tsx
    const isHydrated = useThemeHydrated();

    useEffect(() => {
      if (fontsLoaded && isHydrated) {
        SplashScreen.hideAsync();
      }
    }, [fontsLoaded, isHydrated]);

    if (!fontsLoaded || !isHydrated) {
      return null; // 保持 SplashScreen 显示
    }
    ```

  - 用 ThemeProvider 包装整个应用（最外层）
  - 在 ThemeProvider 内部，创建内部组件获取 colorScheme:
    ```tsx
    function NavigationThemeWrapper({ children }) {
      const { colorScheme } = useTheme();
      return (
        <NavigationThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          {children}
        </NavigationThemeProvider>
      );
    }
    ```
  - 删除 useThemeListener 导入和调用
  - 保持其他 Provider 顺序不变

  **Must NOT do**:
  - ❌ 不改变其他 Provider 的顺序
  - ❌ 不删除任何现有功能
  - ❌ 不使用 Appearance.setColorScheme()
  - ❌ 不在 SplashScreen 隐藏前渲染任何 UI

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (after Task 2)
  - **Blocks**: Task 4-8
  - **Blocked By**: Task 1, 2

  **References**:
  - `app/_layout.tsx` - 当前布局文件，注意现有的 fontsLoaded 和 SplashScreen 逻辑
  - `contexts/theme-context.tsx` - Task 1 创建的 Provider 和 useThemeHydrated hook
  - Expo 官方模式：`<ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>`
  - React Navigation 官方文档：ThemeProvider 需要在 NavigationContainer 外层

  **Acceptance Criteria**:
  - [ ] ThemeProvider 包装整个应用
  - [ ] NavigationThemeProvider 使用 useTheme() 的 colorScheme
  - [ ] SplashScreen 等待 isHydrated && fontsLoaded
  - [ ] useThemeListener 调用已删除
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: Provider 集成正确
    Tool: Bash
    Steps:
      1. grep -n "ThemeProvider" app/_layout.tsx
      2. grep -n "useThemeListener" app/_layout.tsx (应该无结果)
      3. grep -n "useThemeHydrated" app/_layout.tsx
      4. grep -n "isHydrated" app/_layout.tsx
    Expected Result: ThemeProvider 存在，useThemeListener 不存在，isHydrated 逻辑存在
    Evidence: .sisyphus/evidence/task-3-integration.txt

  Scenario: 冷启动无主题闪烁
    Tool: Bash (需要真机或模拟器测试)
    Preconditions: App 完全关闭，zustand 已有持久化主题偏好 "dark"
    Steps:
      1. 启动 app (npx expo start)
      2. 观察 SplashScreen 消失时机
    Expected Result: SplashScreen 消失后立即显示正确的深色主题，无白屏闪烁
    Evidence: .sisyphus/evidence/task-3-cold-start.txt (手动记录)
  ```

  **Commit**: YES
  - Message: `refactor(theme): add ThemeProvider and unified theme types`
  - Files: `contexts/`, `constants/theme.ts`, `app/_layout.tsx`

- [ ] 4. 迁移 app/ 目录组件

  **What to do**:
  - 修改 `app/(tabs)/home.tsx`:
    - 删除 `import { useColorScheme }`
    - 删除 `import { HOME_THEME }`
    - 添加 `import { useTheme }` from `@/contexts`
    - 替换 `const colorScheme = useColorScheme(); const theme = colorScheme === "dark" ? HOME_THEME.dark : HOME_THEME.light;` 为 `const { theme } = useTheme();`
    - 更新 theme.xxx 引用为新结构 theme.home.xxx
  - 修改 `app/(tabs)/profile.tsx`: 同上模式
  - 修改 `app/(tabs)/_layout.tsx`: 同上模式
  - 修改 `app/cat/[id].tsx`: 同上模式

  **Must NOT do**:
  - ❌ 不改变组件逻辑
  - ❌ 不改变样式值
  - ❌ 不改变 UI 行为

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 5, 6, 7, 8)
  - **Blocks**: Task 9
  - **Blocked By**: Task 3

  **References**:
  - `app/(tabs)/home.tsx:15-45` - 现有主题使用模式
  - `app/(tabs)/profile.tsx:18-34` - 现有主题使用模式
  - `contexts/theme-context.tsx` - 新 useTheme hook

  **Acceptance Criteria**:
  - [ ] 4 个文件已迁移
  - [ ] 零 useColorScheme 导入（除了 contexts/）
  - [ ] 零 XXX_THEME 导入
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: app/ 组件迁移完成
    Tool: Bash
    Steps:
      1. grep -r "useColorScheme" app/ --include="*.tsx"
      2. grep -r "HOME_THEME\|PROFILE_THEME\|TABS_THEME\|CAT_DETAIL_THEME" app/ --include="*.tsx"
    Expected Result: 无匹配（或仅在注释中）
    Evidence: .sisyphus/evidence/task-4-migration.txt
  ```

  **Commit**: NO (groups with Task 5-8)

- [ ] 5. 迁移 components/ui/ 组件

  **What to do**:
  - 迁移以下 4 个文件，模式同 Task 4:
    - `components/ui/attribute-chip.tsx`
    - `components/ui/menu-item.tsx`
    - `components/ui/animated-segmented-control.tsx`
    - `components/ui/like-button.tsx`

  **Must NOT do**:
  - ❌ 不改变组件 API
  - ❌ 不改变样式值

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 6, 7, 8)
  - **Blocks**: Task 9
  - **Blocked By**: Task 3

  **References**:
  - `components/ui/like-button.tsx:14-31` - 现有主题使用模式
  - `contexts/theme-context.tsx` - 新 useTheme hook

  **Acceptance Criteria**:
  - [ ] 4 个文件已迁移
  - [ ] 零 useColorScheme 导入
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: ui/ 组件迁移完成
    Tool: Bash
    Steps:
      1. grep -r "useColorScheme" components/ui/ --include="*.tsx"
    Expected Result: 无匹配
    Evidence: .sisyphus/evidence/task-5-migration.txt
  ```

  **Commit**: NO (groups with Task 4, 6-8)

- [ ] 6. 迁移 components/cat/ 组件

  **What to do**:
  - 迁移以下 10 个文件，模式同 Task 4:
    - `components/cat/editable-text.tsx`
    - `components/cat/tag-item.tsx`
    - `components/cat/add-tag-modal.tsx`
    - `components/cat/cat-card.tsx`
    - `components/cat/cat-audit-section.tsx`
    - `components/cat/expandable-tag-list.tsx`
    - `components/cat/audit-log-item.tsx`
    - `components/cat/cat-image-upload-modal.tsx`
    - `components/cat/cat-detail-skeleton.tsx`
    - `components/cat/cat-image-carousel.tsx`
    - `components/cat/cat-comments-section.tsx`

  **Must NOT do**:
  - ❌ 不改变组件 API
  - ❌ 不改变样式值

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 5, 7, 8)
  - **Blocks**: Task 9
  - **Blocked By**: Task 3

  **References**:
  - `components/cat/cat-card.tsx:12-31` - 现有主题使用模式
  - `contexts/theme-context.tsx` - 新 useTheme hook

  **Acceptance Criteria**:
  - [ ] 10+ 个文件已迁移
  - [ ] 零 useColorScheme 导入
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: cat/ 组件迁移完成
    Tool: Bash
    Steps:
      1. grep -r "useColorScheme" components/cat/ --include="*.tsx"
    Expected Result: 无匹配
    Evidence: .sisyphus/evidence/task-6-migration.txt
  ```

  **Commit**: NO (groups with Task 4, 5, 7, 8)

- [ ] 7. 迁移 components/comment/ 组件

  **What to do**:
  - 迁移以下 3 个文件，模式同 Task 4:
    - `components/comment/reply-item.tsx`
    - `components/comment/comment-item.tsx`
    - `components/comment/comment-input.tsx`

  **Must NOT do**:
  - ❌ 不改变组件 API
  - ❌ 不改变样式值

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 5, 6, 8)
  - **Blocks**: Task 9
  - **Blocked By**: Task 3

  **References**:
  - `components/comment/comment-item.tsx:26-53` - 现有主题使用模式
  - `contexts/theme-context.tsx` - 新 useTheme hook

  **Acceptance Criteria**:
  - [ ] 3 个文件已迁移
  - [ ] 零 useColorScheme 导入
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: comment/ 组件迁移完成
    Tool: Bash
    Steps:
      1. grep -r "useColorScheme" components/comment/ --include="*.tsx"
    Expected Result: 无匹配
    Evidence: .sisyphus/evidence/task-7-migration.txt
  ```

  **Commit**: NO (groups with Task 4-6, 8)

- [ ] 8. 迁移 components/user/ 组件

  **What to do**:
  - 迁移以下 3 个文件，模式同 Task 4:
    - `components/user/theme-picker-modal.tsx`
    - `components/user/logout-confirm-modal.tsx`
    - `components/user/avatar-upload-modal.tsx`

  **Must NOT do**:
  - ❌ 不改变组件 API
  - ❌ 不改变 ThemePickerModal 的功能逻辑（它调用 setTheme 是正确的）

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 5, 6, 7)
  - **Blocks**: Task 9
  - **Blocked By**: Task 3

  **References**:
  - `components/user/theme-picker-modal.tsx:36-45` - 现有主题使用模式
  - `contexts/theme-context.tsx` - 新 useTheme hook

  **Acceptance Criteria**:
  - [ ] 3 个文件已迁移
  - [ ] 零 useColorScheme 导入
  - [ ] `pnpm tsc --noEmit` 通过

  **QA Scenarios**:

  ```
  Scenario: user/ 组件迁移完成
    Tool: Bash
    Steps:
      1. grep -r "useColorScheme" components/user/ --include="*.tsx"
    Expected Result: 无匹配
    Evidence: .sisyphus/evidence/task-8-migration.txt
  ```

  **Commit**: YES
  - Message: `refactor(theme): migrate all components to useTheme hook`
  - Files: `app/`, `components/`

- [ ] 9. 删除旧代码 + 最终验证

  **What to do**:
  - 删除 `hooks/user/use-theme-listener.ts`
  - 更新 `hooks/user/index.ts` 移除 use-theme-listener 导出
  - 验证 stores/theme-store.ts 保持不变（只用于存储偏好）
  - 运行完整验证：
    - `pnpm tsc --noEmit`
    - `pnpm lint`
    - `grep -r "Appearance.setColorScheme"` 确认零匹配
    - `grep -r "useColorScheme" --include="*.tsx"` 确认只在 contexts/ 中存在

  **Must NOT do**:
  - ❌ 不删除 theme-store.ts（仍需要存储用户偏好）
  - ❌ 不改变 stores/index.ts 的其他导出

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (sequential, after all migrations)
  - **Blocks**: F1-F4
  - **Blocked By**: Task 4, 5, 6, 7, 8

  **References**:
  - `hooks/user/use-theme-listener.ts` - 待删除文件
  - `hooks/user/index.ts` - 需要更新导出

  **Acceptance Criteria**:
  - [ ] use-theme-listener.ts 已删除
  - [ ] `pnpm tsc --noEmit` 通过
  - [ ] `pnpm lint` 通过
  - [ ] 零 Appearance.setColorScheme() 调用
  - [ ] useColorScheme 只在 contexts/theme-context.tsx 中使用

  **QA Scenarios**:

  ```
  Scenario: 旧代码清理完成
    Tool: Bash
    Steps:
      1. test ! -f hooks/user/use-theme-listener.ts
      2. grep -r "Appearance.setColorScheme" --include="*.ts" --include="*.tsx"
      3. pnpm tsc --noEmit
      4. pnpm lint
    Expected Result: 文件不存在，无 Appearance.setColorScheme 调用，构建和 lint 通过
    Evidence: .sisyphus/evidence/task-9-cleanup.txt

  Scenario: useColorScheme 使用位置正确
    Tool: Bash
    Steps:
      1. grep -rn "useColorScheme" --include="*.tsx" | grep -v "contexts/theme"
    Expected Result: 无匹配（useColorScheme 只在 theme-context.tsx 中使用）
    Evidence: .sisyphus/evidence/task-9-usecolorscheme-check.txt
  ```

  **Commit**: YES
  - Message: `refactor(theme): remove legacy theme listener and cleanup`
  - Files: `hooks/user/`

---

## Final Verification Wave

- [ ] F1. **Plan Compliance Audit** — `oracle`
      Read the plan end-to-end. For each "Must Have": verify implementation exists. For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
      Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
      Run `pnpm tsc --noEmit` + `pnpm lint`. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check for AI slop patterns.
      Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Runtime QA - 主题切换测试** — `unspecified-high`
      启动 Expo app，测试三种主题切换：系统→深色→浅色→系统。验证：无闪烁、无延迟、所有页面一致、状态栏跟随。
      Output: `Scenarios [N/N pass] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
      For each task: read "What to do", read actual diff. Verify 1:1 — everything in spec was built, nothing beyond spec. Check "Must NOT do" compliance.
      Output: `Tasks [N/N compliant] | VERDICT`

---

## Commit Strategy

| Wave | Commit Message                                               | Files                         |
| ---- | ------------------------------------------------------------ | ----------------------------- |
| 1    | `refactor(theme): add ThemeProvider and unified theme types` | contexts/, constants/theme.ts |
| 2    | `refactor(theme): migrate components to useTheme hook`       | app/, components/             |
| 3    | `refactor(theme): remove legacy theme listener and cleanup`  | hooks/, stores/               |

---

## Success Criteria

### Verification Commands

```bash
pnpm tsc --noEmit  # Expected: 0 errors
pnpm lint          # Expected: 0 errors
grep -r "Appearance.setColorScheme" --include="*.ts" --include="*.tsx"  # Expected: 0 matches
grep -r "useColorScheme" --include="*.tsx" | grep -v "contexts/theme"   # Expected: only _layout.tsx
```

### Final Checklist

- [ ] 单一真相源：所有组件通过 useTheme() 获取主题
- [ ] 零 Appearance.setColorScheme() 调用
- [ ] 主题切换流畅无闪烁
- [ ] TypeScript 类型完整
- [ ] 所有三种模式工作正常：系统/深色/浅色
