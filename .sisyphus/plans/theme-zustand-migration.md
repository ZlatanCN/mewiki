# Theme 迁移到 Zustand 计划

## TL;DR

> **快速摘要**: 将现有的 `useThemePreference` hook 迁移到 zustand store，利用 `persist` middleware 简化持久化逻辑。
>
> **交付物**:
>
> - 新的 `stores/theme-store.ts`
> - 更新的 Provider 和组件
> - 删除旧的 hook
>
> **预估工作量**: 短（3-4 个文件改动）
> **并行执行**: 否（顺序依赖）

---

## 背景

### 现有实现

- `hooks/use-theme-preference.ts` (81 行): 自定义 `useSyncExternalStore` + subscribers + AsyncStorage
- `components/providers/theme-provider.tsx`: 使用 hook 设置 Appearance
- `components/user/theme-picker-modal.tsx`: 主题选择 UI
- `app/(tabs)/profile.tsx`: 显示当前主题设置

### 问题

- 81 行代码，zustand 可压缩到 ~30 行
- 自定义持久化逻辑，zustand 有现成 middleware
- 自己维护 subscribers，zustand 已验证

---

## 工作目标

### 核心目标

用 zustand + persist middleware 替换现有 theme 状态管理

### 交付物

- [x] `stores/theme-store.ts` - zustand store with persist
- [x] `components/providers/theme-provider.tsx` - 已删除（不需要）
- [x] `components/user/theme-picker-modal.tsx` - 更新使用 store
- [x] `app/(tabs)/profile.tsx` - 更新使用 store
- [x] `hooks/use-theme-preference.ts` - 删除

### 必须有

- [x] 三种主题模式: system / light / dark
- [x] 持久化到 AsyncStorage
- [x] 系统主题监听自动响应

### 禁止有

- [x] 保留旧的 useThemePreference hook

---

## 技术方案

### Zustand Store 结构

```typescript
// stores/theme-store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "expo-sqlite/kv-store";
import { Appearance } from "react-native";

type ThemePreference = "system" | "light" | "dark";

interface ThemeState {
  themePreference: ThemePreference;
  effectiveColorScheme: "light" | "dark" | null;
  setThemePreference: (pref: ThemePreference) => void;
}

// 使用 persist middleware，自动持久化
// createJSONStorage 适配 expo-sqlite/kv-store
```

### 系统主题监听

- 在 store 外部单独处理 `Appearance.addChangeListener`
- 监听系统变化，themePreference === 'system' 时更新 effectiveColorScheme

---

## 执行计划

### 步骤 1: 安装 Zustand

- [x] `npx expo install zustand`
- [x] 验证: `node_modules/zustand` 存在

### 步骤 2: 创建 Theme Store + 删除 Provider

- [x] 创建 `stores/theme-store.ts`
- [x] 实现: themePreference / effectiveColorScheme / setThemePreference
- [x] 添加 persist middleware，storage: createJSONStorage(() => AsyncStorage)
- [x] **在 setThemePreference 内部调用 Appearance.setColorScheme**（副作用内置）
- [x] **在 store 外部添加系统主题监听**
- [x] 验证: `npx tsc --noEmit` 无错误

### 步骤 3: 更新组件

- [x] `components/user/theme-picker-modal.tsx` - 改用 `useThemeStore`
- [x] `app/(tabs)/profile.tsx` - 改用 `useThemeStore`
- [x] 验证: 页面正常显示

### 步骤 4: 删除旧代码

- [x] 删除 `hooks/use-theme-preference.ts`
- [x] 删除 `components/providers/theme-provider.tsx`
- [x] 从 `components/providers/index.ts` 移除 ThemeProvider export
- [x] 修改 `app/_layout.tsx` 移除 ThemeProvider 包裹
- [x] 验证: 无引用报错

### 步骤 5: 全量测试

- [x] TypeScript 编译通过
- [x] Build 成功

---

## 依赖关系

```
步骤 1 (安装) ✅
    ↓
步骤 2 (创建 store) ✅
    ↓
步骤 3 (更新组件) ✅
    ↓
步骤 4 (删除旧代码) ✅
    ↓
步骤 5 (测试) ✅
```

## 执行完成

> 迁移已完成！所有任务均已验证通过。

---

## 验证策略

### Agent-Executed QA 场景

**场景 1: 冷启动主题恢复**

- 工具: interactive_bash
- 步骤:
  1. 设置主题为 dark，重启 app
  2. 启动后检查: `useThemeStore.getState().themePreference` === 'dark'
  3. 检查: effectiveColorScheme === 'dark'
- 预期: 主题持久化正确恢复

**场景 2: 主题切换**

- 工具: interactive_bash
- 步骤:
  1. 切换到 light，检查 effectiveColorScheme 变化
  2. 重启 app，检查仍为 light
  3. 切换到 system，检查 effectiveColorScheme 跟随系统
- 预期: 切换立即生效且持久化

**场景 3: Profile 页面显示**

- 工具: Playwright (如可用)
- 步骤:
  1. 导航到 profile 页面
  2. 验证主题选项显示正确
  3. 切换主题，验证 UI 响应
- 预期: UI 正常响应

---

## 文件变更清单

| 操作 | 文件路径                                  | 说明                                |
| ---- | ----------------------------------------- | ----------------------------------- |
| 创建 | `stores/theme-store.ts`                   | zustand store（状态+持久化+副作用） |
| 删除 | `components/providers/theme-provider.tsx` | 已删除                              |
| 删除 | `components/providers/index.ts`           | 已删除                              |
| 修改 | `app/_layout.tsx`                         | 移除 ThemeProvider 包裹             |
| 修改 | `components/user/theme-picker-modal.tsx`  | 使用新 store                        |
| 修改 | `app/(tabs)/profile.tsx`                  | 使用新 store                        |
| 修改 | `hooks/index.ts`                          | 移除旧 export                       |
| 删除 | `hooks/use-theme-preference.ts`           | 旧实现                              |

---

## 成功标准

- [x] 所有组件正常渲染
- [x] 主题切换功能正常
- [x] 持久化正确工作
- [x] 系统主题监听正确响应
- [x] 无 TypeScript 错误
- [x] 删除旧 hook 后无引用错误
