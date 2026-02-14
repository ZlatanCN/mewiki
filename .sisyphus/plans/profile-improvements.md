# Profile 页面改进：退出确认 Modal 与主题切换

## TL;DR

> **Quick Summary**: 优化 Profile 页面的退出登录交互（从 Alert 改为底部划出 Modal），并添加主题切换功能（系统/浅色/深色）。
>
> **Deliverables**:
>
> - `hooks/use-theme-preference.ts`: 主题偏好管理 Hook（AsyncStorage + 系统监听）
> - `components/providers/theme-provider.tsx`: 全局主题 Provider（设置 Appearance）
> - `components/user/logout-confirm-modal.tsx`: 退出确认 Modal
> - `components/user/theme-picker-modal.tsx`: 主题选择 Modal
> - `components/user/index.ts`: 更新导出
> - `app/_layout.tsx`: 添加 ThemeProvider 包裹
> - `app/(tabs)/profile.tsx`: 集成 MenuItems 和 Modals
>
> **Estimated Effort**: Short (25-35 minutes)
> **Parallel Execution**: NO - 顺序执行
> **Critical Path**: Hook → Provider → Modals → Profile Integration

---

## Context

### Original Request

1. 将退出登录的 Alert 改为底部划出 Modal，提升 UI/UX 体验
2. 添加主题切换 MenuItem，支持系统/浅色/深色三种模式

### Design Decisions

**退出确认 Modal:**

- 底部划出（与 AvatarUploadModal 一致）
- 粉色主题按钮（保持原有样式）
- 显示"确定退出"和"取消"按钮

**主题选择 Modal:**

- 底部划出，三行选项
- 图标区分：contrast(系统)/sunny(浅色)/moon(深色)
- 当前选中显示 ✓ checkmark
- 切换时 300ms 淡入淡出动画
- MenuItem 显示当前选择作为 subtitle

**技术方案:**

- 存储: `AsyncStorage` (`expo-sqlite/kv-store`)
- Key: `"theme-preference"`
- Values: `"system"` | `"light"` | `"dark"`
- Hook: `useThemePreference()` 管理状态和监听系统变化

---

## Work Objectives

### Core Objective

优化 Profile 页面的退出登录交互体验，并添加主题切换功能，保持与现有 UI/UX 风格一致。

### Concrete Deliverables

- `hooks/use-theme-preference.ts`: 主题管理 Hook
- `components/providers/theme-provider.tsx`: 全局主题 Provider（核心：Appearance.setColorScheme）
- `components/providers/index.ts`: Provider 导出
- `components/user/logout-confirm-modal.tsx`: 退出确认 Modal
- `components/user/theme-picker-modal.tsx`: 主题选择 Modal
- `components/user/index.ts`: 更新导出
- `app/_layout.tsx`: 添加 ThemeProvider 包裹
- `app/(tabs)/profile.tsx`: 集成 MenuItems 和 Modals（**无需修改 useColorScheme**）

### Definition of Done

- [x] 点击"退出登录"打开底部 Modal（非 Alert）
- [x] 点击"外观"打开主题选择 Modal
- [x] 主题切换后立即生效，有过渡动画
- [x] 主题偏好持久化存储
- [x] 重启应用后保持用户选择
- [x] MenuItem 显示当前主题作为 subtitle

### Must Have

- 底部划出 Modal 交互
- 系统/浅色/深色三种主题选项
- AsyncStorage 持久化
- 300ms 过渡动画
- 复用现有 `UPLOAD_AVATAR_MODAL_THEME`

### Must NOT Have (Guardrails)

- **不改每个页面的 useColorScheme**（使用全局 ThemeProvider）
- 不修改现有组件的主题获取逻辑
- 不添加新的依赖库

---

## Execution Strategy

### Sequential Execution

```
Step 1: hooks/use-theme-preference.ts (主题管理 Hook)
    ↓
Step 2: components/providers/theme-provider.tsx (全局 Provider)
    ↓
Step 3: components/providers/index.ts (Provider 导出)
    ↓
Step 4: app/_layout.tsx (添加 Provider 包裹)
    ↓
Step 5: components/user/logout-confirm-modal.tsx (退出确认)
    ↓
Step 6: components/user/theme-picker-modal.tsx (主题选择)
    ↓
Step 7: components/user/index.ts (更新导出)
    ↓
Step 8: app/(tabs)/profile.tsx (集成 MenuItems)
```

---

## TODOs

---

### Task 1: 创建 hooks/use-theme-preference.ts - 主题管理 Hook

**What to do**:
创建主题偏好管理 Hook，支持：

- 从 AsyncStorage 读取/写入主题偏好
- 监听系统主题变化（当选择"系统"时）
- 计算实际生效的主题（effectiveColorScheme）
- 提供 setThemePreference 方法

**Must NOT do**:

- 不要修改全局 Appearance API
- 不要强制重新渲染整个应用（由调用方处理）

**Recommended Agent Profile**:

- **Category**: `quick`
- **Skills**: []
- **Reason**: Hook 实现，参考现有 useUser 模式

**Parallelization**:

- **Can Run In Parallel**: NO
- **Sequential**: Task 1 of 5
- **Blocks**: Task 3 (ThemePickerModal 依赖此 Hook)

**References**:

**Pattern References**:

- `hooks/auth/use-user.ts:1-15` - Hook 结构模式
- `hooks/cat/use-upload-cat-image.ts:1-15` - useMutation 模式（参考 useEffect 结构）

**External Library**:

- `expo-sqlite/kv-store` - AsyncStorage 替代方案

**Implementation Requirements**:

```typescript
// hooks/use-theme-preference.ts
import { useEffect, useState } from "react";
import { Appearance, ColorSchemeName } from "react-native";
import AsyncStorage from "expo-sqlite/kv-store";

type ThemePreference = "system" | "light" | "dark";

const THEME_STORAGE_KEY = "theme-preference";

const useThemePreference = () => {
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>("system");
  const [effectiveColorScheme, setEffectiveColorScheme] =
    useState<ColorSchemeName>("light");

  // 初始化：从 AsyncStorage 读取
  useEffect(() => {
    const loadTheme = async () => {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored) {
        setThemePreferenceState(stored as ThemePreference);
      }
    };
    loadTheme();
  }, []);

  // 监听系统主题变化（当选择 system 时）
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (themePreference === "system") {
        setEffectiveColorScheme(colorScheme);
      }
    });

    return () => subscription.remove();
  }, [themePreference]);

  // 计算实际生效的主题
  useEffect(() => {
    if (themePreference === "system") {
      setEffectiveColorScheme(Appearance.getColorScheme());
    } else {
      setEffectiveColorScheme(themePreference);
    }
  }, [themePreference]);

  // 设置主题偏好
  const setThemePreference = async (preference: ThemePreference) => {
    setThemePreferenceState(preference);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, preference);
  };

  return {
    themePreference,
    setThemePreference,
    effectiveColorScheme,
  };
};

export { useThemePreference };
export type { ThemePreference };
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: Hook 从 AsyncStorage 读取主题
  Tool: Bash
  Steps:
    1. grep -n "AsyncStorage.getItem" hooks/use-theme-preference.ts
    2. grep -n "theme-preference" hooks/use-theme-preference.ts
  Expected Result:
    - 使用 AsyncStorage 读取存储
    - Storage key 为 "theme-preference"
  Evidence: Code pattern match

Scenario: Hook 监听系统主题变化
  Tool: Bash
  Steps:
    1. grep -n "Appearance.addChangeListener" hooks/use-theme-preference.ts
    2. grep -n "useEffect" hooks/use-theme-preference.ts
  Expected Result:
    - 使用 Appearance.addChangeListener
    - 在 useEffect 中设置监听
  Evidence: Listener pattern present

Scenario: Hook 返回正确的类型
  Tool: Bash
  Steps:
    1. grep -n "export.*useThemePreference" hooks/use-theme-preference.ts
    2. grep -n "ThemePreference" hooks/use-theme-preference.ts
  Expected Result:
    - Hook 被正确导出
    - ThemePreference 类型被导出
  Evidence: Export statements present
```

**Commit**: YES

- Message: `feat(hooks): add useThemePreference for theme management`
- Files: `hooks/use-theme-preference.ts`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 2: 创建 components/providers/theme-provider.tsx - 全局主题 Provider

**What to do**:
创建全局 ThemeProvider，使用 React Native 官方 `Appearance.setColorScheme()` API，让所有页面的 `useColorScheme()` 自动返回用户选择的主题。

**为什么这是最佳方案**:

- ✅ 官方 API：`Appearance.setColorScheme()` 是 React Native 标准方法
- ✅ 全局生效：自动影响所有使用 `useColorScheme()` 的组件
- ✅ 无需修改：不改任何现有页面的代码
- ✅ 标准做法：这是 React Native 推荐的主题切换方式

**Implementation Requirements**:

```typescript
// components/providers/theme-provider.tsx
import { useEffect } from "react";
import { Appearance } from "react-native";
import { useThemePreference } from "@/hooks/use-theme-preference";

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { effectiveColorScheme } = useThemePreference();

  useEffect(() => {
    // 强制设置应用的颜色方案，所有 useColorScheme() 都会返回这个值
    Appearance.setColorScheme(effectiveColorScheme);
  }, [effectiveColorScheme]);

  return children;
};

export { ThemeProvider };
```

**Acceptance Criteria**:

```
Scenario: ThemeProvider 正确设置 Appearance
  Tool: Bash
  Steps:
    1. grep -n "Appearance.setColorScheme" components/providers/theme-provider.tsx
    2. grep -n "useThemePreference" components/providers/theme-provider.tsx
    3. grep -n "effectiveColorScheme" components/providers/theme-provider.tsx
  Expected Result:
    - 使用 Appearance.setColorScheme 设置主题
    - 从 useThemePreference 获取 effectiveColorScheme
    - 在 useEffect 中监听变化
  Evidence: Provider implementation correct
```

**Commit**: YES

- Message: `feat(providers): add ThemeProvider for global theme control`
- Files: `components/providers/theme-provider.tsx`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 3: 创建 components/providers/index.ts - Provider 导出

**What to do**:
创建 Provider 导出文件。

**Implementation Requirements**:

```typescript
// components/providers/index.ts
export { ThemeProvider } from "./theme-provider";
```

**Acceptance Criteria**:

```
Scenario: ThemeProvider 被正确导出
  Tool: Bash
  Steps:
    1. grep -n "export.*ThemeProvider" components/providers/index.ts
  Expected Result:
    - ThemeProvider 被导出
  Evidence: Export present
```

**Commit**: YES

- Message: `feat(providers): add providers index exports`
- Files: `components/providers/index.ts`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 4: 修改 app/\_layout.tsx - 添加 ThemeProvider 包裹

**What to do**:
在根布局中添加 ThemeProvider 包裹，确保全局主题生效。

**Implementation Requirements**:

```typescript
// app/_layout.tsx
import { ThemeProvider } from "@/components/providers";

export default function RootLayout() {
  return (
    <ThemeProvider>
      {/* 你的其他 Provider */}
      <Slot />
    </ThemeProvider>
  );
}
```

**Acceptance Criteria**:

```
Scenario: ThemeProvider 包裹根布局
  Tool: Bash
  Steps:
    1. grep -n "ThemeProvider" app/_layout.tsx
    2. grep -n "@/components/providers" app/_layout.tsx
  Expected Result:
    - ThemeProvider 被导入
    - ThemeProvider 包裹 Slot 或 children
  Evidence: Provider integration present
```

**Commit**: YES

- Message: `feat(layout): add ThemeProvider to root layout`
- Files: `app/_layout.tsx`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 5: 创建 components/user/logout-confirm-modal.tsx - 退出确认 Modal

**What to do**:
创建底部划出的退出确认 Modal，复用 AvatarUploadModal 的结构，但简化为纯确认交互。

**Must NOT do**:

- 不要复用 Alert（保持 Modal 一致性）
- 不要添加其他功能（仅确认/取消）

**Recommended Agent Profile**:

- **Category**: `visual-engineering`
- **Skills**: [`frontend-ui-ux`]
- **Reason**: UI 组件，需要与现有 Modal 风格一致

**Parallelization**:

- **Can Run In Parallel**: NO
- **Sequential**: Task 5 of 8
- **Blocks**: Task 8

**References**:

**Pattern References**:

- `components/user/avatar-upload-modal.tsx:1-244` - Modal 结构模板
- `constants/theme.ts:643-676` - UPLOAD_AVATAR_MODAL_THEME

**WHY Each Reference Matters**:

- AvatarUploadModal 提供了完整的基础 Modal 结构（动画、遮罩、手势）
- 复用相同的 theme 配置保持视觉一致性

**Implementation Requirements**:

```typescript
// components/user/logout-confirm-modal.tsx
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { UPLOAD_AVATAR_MODAL_THEME } from "@/constants/theme";

type LogoutConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const LogoutConfirmModal = ({
  visible,
  onClose,
  onConfirm,
}: LogoutConfirmModalProps) => {
  const colorScheme = useColorScheme();
  const theme =
    colorScheme === "dark"
      ? UPLOAD_AVATAR_MODAL_THEME.dark
      : UPLOAD_AVATAR_MODAL_THEME.light;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.container}
        >
          <Pressable
            style={[styles.content, { backgroundColor: theme.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 顶部指示条 */}
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.inputPlaceholder + "4D" },
              ]}
            />

            {/* 警告图标 */}
            <View style={styles.iconContainer}>
              <Ionicons
                color={theme.confirmButton}
                name="log-out"
                size={48}
              />
            </View>

            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                退出登录
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.inputPlaceholder }]}
              >
                确定要退出登录吗？
              </Text>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                onPress={onClose}
              >
                <Text style={[styles.btnText, { color: theme.cancelText }]}>
                  取消
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btn,
                  styles.confirmBtn,
                  { backgroundColor: theme.confirmButton },
                ]}
                onPress={handleConfirm}
              >
                <Text style={[styles.btnText, { color: theme.confirmText }]}>
                  确定退出
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  btn: {
    alignItems: "center",
    borderRadius: 16,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 16,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  confirmBtn: { flex: 2 },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 24,
    width: 36,
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 32 },
  header: { alignItems: "center", marginBottom: 8 },
  iconContainer: {
    alignItems: "center",
    marginBottom: 16,
    marginTop: 8,
  },
  overlay: { flex: 1, justifyContent: "flex-end" },
  subtitle: { fontSize: 14, marginTop: 8, textAlign: "center" },
  title: { fontSize: 20, fontWeight: "800" },
});

export { LogoutConfirmModal };
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: Modal 结构正确
  Tool: Bash
  Steps:
    1. grep -n "LogoutConfirmModal" components/user/logout-confirm-modal.tsx
    2. grep -n "UPLOAD_AVATAR_MODAL_THEME" components/user/logout-confirm-modal.tsx
    3. grep -n "animationType.*slide" components/user/logout-confirm-modal.tsx
  Expected Result:
    - 组件正确导出
    - 使用 UPLOAD_AVATAR_MODAL_THEME
    - 使用 slide 动画
  Evidence: Modal structure correct

Scenario: 按钮样式正确
  Tool: Bash
  Steps:
    1. grep -n "确定退出" components/user/logout-confirm-modal.tsx
    2. grep -n "cancelButton\|confirmButton" components/user/logout-confirm-modal.tsx
  Expected Result:
    - 确认按钮文字为"确定退出"
    - 使用 theme 的 cancelButton 和 confirmButton 颜色
  Evidence: Button styling correct
```

**Commit**: YES

- Message: `feat(components): add LogoutConfirmModal`
- Files: `components/user/logout-confirm-modal.tsx`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 6: 创建 components/user/theme-picker-modal.tsx - 主题选择 Modal

**What to do**:
创建底部划出的主题选择 Modal，三行选项（系统/浅色/深色），当前选中显示 checkmark，切换时有动画。

**Must NOT do**:

- 不要立即强制重新渲染整个应用（使用 LayoutAnimation 平滑过渡）
- 不要添加其他选项

**Recommended Agent Profile**:

- **Category**: `visual-engineering`
- **Skills**: [`frontend-ui-ux`]

**Parallelization**:

- **Can Run In Parallel**: NO
- **Sequential**: Task 6 of 8
- **Blocks**: Task 8

**References**:

**Pattern References**:

- `components/user/avatar-upload-modal.tsx` - Modal 结构
- `hooks/use-theme-preference.ts` (Task 1) - 主题管理

**Implementation Requirements**:

```typescript
// components/user/theme-picker-modal.tsx
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
  LayoutAnimation,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { UPLOAD_AVATAR_MODAL_THEME } from "@/constants/theme";
import { useThemePreference, ThemePreference } from "@/hooks/use-theme-preference";

type ThemePickerModalProps = {
  visible: boolean;
  onClose: () => void;
};

const themeOptions: { value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "system", label: "跟随系统", icon: "contrast" },
  { value: "light", label: "浅色模式", icon: "sunny" },
  { value: "dark", label: "深色模式", icon: "moon" },
];

const ThemePickerModal = ({ visible, onClose }: ThemePickerModalProps) => {
  const colorScheme = useColorScheme();
  const { themePreference, setThemePreference } = useThemePreference();

  const theme =
    colorScheme === "dark"
      ? UPLOAD_AVATAR_MODAL_THEME.dark
      : UPLOAD_AVATAR_MODAL_THEME.light;

  const handleSelect = async (value: ThemePreference) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    await setThemePreference(value);
    // 不关闭 Modal，让用户看到选择结果
  };

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.container}
        >
          <Pressable
            style={[styles.content, { backgroundColor: theme.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 顶部指示条 */}
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.inputPlaceholder + "4D" },
              ]}
            />

            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                外观
              </Text>
            </View>

            {/* 选项列表 */}
            <View style={styles.optionsContainer}>
              {themeOptions.map((option, index) => (
                <TouchableOpacity
                  key={option.value}
                  activeOpacity={0.7}
                  style={[
                    styles.option,
                    index !== themeOptions.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: theme.inputPlaceholder + "30",
                    },
                  ]}
                  onPress={() => handleSelect(option.value)}
                >
                  <View style={styles.optionLeft}>
                    <Ionicons
                      color={theme.title}
                      name={option.icon}
                      size={22}
                    />
                    <Text style={[styles.optionLabel, { color: theme.title }]}>
                      {option.label}
                    </Text>
                  </View>

                  {themePreference === option.value && (
                    <Ionicons
                      color={theme.confirmButton}
                      name="checkmark"
                      size={22}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* 完成按钮 */}
            <TouchableOpacity
              style={[
                styles.doneButton,
                { backgroundColor: theme.confirmButton },
              ]}
              onPress={onClose}
            >
              <Text style={[styles.doneButtonText, { color: theme.confirmText }]}>
                完成
              </Text>
            </TouchableOpacity>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  doneButton: {
    alignItems: "center",
    borderRadius: 16,
    justifyContent: "center",
    marginTop: 24,
    paddingVertical: 16,
  },
  doneButtonText: { fontSize: 16, fontWeight: "700" },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 20,
    width: 36,
  },
  header: { alignItems: "center", marginBottom: 20 },
  option: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 12,
  },
  optionLeft: {
    alignItems: "center",
    flexDirection: "row",
  },
  optionsContainer: {
    marginTop: 8,
  },
  overlay: { flex: 1, justifyContent: "flex-end" },
  title: { fontSize: 18, fontWeight: "800" },
});

export { ThemePickerModal };
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: 三个主题选项正确显示
  Tool: Bash
  Steps:
    1. grep -n "system.*light.*dark" components/user/theme-picker-modal.tsx
    2. grep -n "contrast\|sunny\|moon" components/user/theme-picker-modal.tsx
    3. grep -n "跟随系统\|浅色模式\|深色模式" components/user/theme-picker-modal.tsx
  Expected Result:
    - 三个选项都定义
    - 对应图标正确
    - 中文标签正确
  Evidence: Options configuration correct

Scenario: 当前选中显示 checkmark
  Tool: Bash
  Steps:
    1. grep -n "themePreference === option.value" components/user/theme-picker-modal.tsx
    2. grep -n "checkmark" components/user/theme-picker-modal.tsx
  Expected Result:
    - 条件渲染 checkmark 图标
    - 使用 confirmButton 颜色
  Evidence: Checkmark logic present

Scenario: 使用 LayoutAnimation
  Tool: Bash
  Steps:
    1. grep -n "LayoutAnimation" components/user/theme-picker-modal.tsx
    2. grep -n "configureNext" components/user/theme-picker-modal.tsx
  Expected Result:
    - 导入 LayoutAnimation
    - 使用 configureNext
  Evidence: Animation configured
```

**Commit**: YES

- Message: `feat(components): add ThemePickerModal`
- Files: `components/user/theme-picker-modal.tsx`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 7: 更新 components/user/index.ts - 添加导出

**What to do**:
更新 `components/user/index.ts`，添加新组件的导出。

**Implementation Requirements**:

```typescript
// components/user/index.ts
export { AvatarUploadModal } from "./avatar-upload-modal";
export { LogoutConfirmModal } from "./logout-confirm-modal";
export { ThemePickerModal } from "./theme-picker-modal";
```

**Acceptance Criteria**:

```
Scenario: 所有组件都导出
  Tool: Bash
  Steps:
    1. grep -n "AvatarUploadModal" components/user/index.ts
    2. grep -n "LogoutConfirmModal" components/user/index.ts
    3. grep -n "ThemePickerModal" components/user/index.ts
  Expected Result:
    - 三个组件都有导出
  Evidence: All exports present
```

**Commit**: YES

- Message: `feat(components): update user index exports`
- Files: `components/user/index.ts`
- Pre-commit: `npx tsc --noEmit` passes

---

### Task 8: 修改 app/(tabs)/profile.tsx - 集成 MenuItems 和 Modals

**What to do**:
修改 Profile 页面：

1. 导入新组件和 Hook
2. 添加 `isLogoutModalVisible` 和 `isThemeModalVisible` 状态
3. 使用 `useThemePreference` 获取当前主题（**仅用于显示 subtitle**）
4. 添加"外观" MenuItem（带 subtitle 显示当前主题）
5. 修改"退出登录" MenuItem（打开 Modal 而非 Alert）
6. 添加两个 Modal 组件

**重要说明**:

- **不需要修改 useColorScheme()** - ThemeProvider 已经全局设置了
- 现有代码 `const colorScheme = useColorScheme()` 会自动返回用户选择的主题

**Must NOT do**:

- 不要删除现有的 Alert 逻辑（保留作为 fallback）
- 不要改变其他样式

**Implementation Requirements**:

```typescript
// 添加导入
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  TouchableOpacity,
  LayoutAnimation,  // 添加
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { AvatarUploadModal, LogoutConfirmModal, ThemePickerModal } from "@/components/user";
import { useLogout } from "@/hooks/auth/use-logout";
import { PROFILE_THEME } from "@/constants/theme";
import { MenuItem } from "@/components/ui";
import { useUser } from "@/hooks/user";
import { useThemePreference } from "@/hooks/use-theme-preference";  // 添加

const ProfilePage = () => {
  const { mutate: logout } = useLogout();
  const { data: user } = useUser();
  const { themePreference } = useThemePreference();  // 仅用于显示当前选择
  const colorScheme = useColorScheme();  // ThemeProvider 已全局设置，自动返回用户选择的主题

  // 直接使用 useColorScheme()，ThemeProvider 已经处理了主题切换
  const colors =
    colorScheme === "dark" ? PROFILE_THEME.dark : PROFILE_THEME.light;

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);  // 添加
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);  // 添加

  // 主题标签映射
  const themeLabelMap = {
    system: "系统",
    light: "浅色",
    dark: "深色",
  };

  // 删除旧的 handleLogout Alert 逻辑，改为打开 Modal
  // const handleLogout = () => { ... Alert ... };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: colors.container }]}
    >
      {/* ... 头像部分不变 ... */}

      {/* 外观设置 */}
      <View style={styles.section}>
        <MenuItem
          icon="color-palette"
          subtitle={themeLabelMap[themePreference]}  // 显示当前主题
          title="外观"
          onPress={() => setIsThemeModalVisible(true)}
        />
      </View>

      {/* 退出登录 */}
      <View style={styles.section}>
        <MenuItem
          destructive
          isLast
          icon="log-out"
          title="退出登录"
          onPress={() => setIsLogoutModalVisible(true)}  // 改为打开 Modal
        />
      </View>

      {/* ... Footer 不变 ... */}

      <AvatarUploadModal
        defaultAvatarUrl={user?.avatar_url}
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />

      {/* 新增：退出确认 Modal */}
      <LogoutConfirmModal
        visible={isLogoutModalVisible}
        onClose={() => setIsLogoutModalVisible(false)}
        onConfirm={() => logout()}
      />

      {/* 新增：主题选择 Modal */}
      <ThemePickerModal
        visible={isThemeModalVisible}
        onClose={() => setIsThemeModalVisible(false)}
      />
    </ScrollView>
  );
};
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: Profile 导入所有新组件
  Tool: Bash
  Steps:
    1. grep -n "LogoutConfirmModal" app/(tabs)/profile.tsx
    2. grep -n "ThemePickerModal" app/(tabs)/profile.tsx
    3. grep -n "useThemePreference" app/(tabs)/profile.tsx
  Expected Result:
    - 所有新组件都被导入
    - Hook 被导入
  Evidence: Imports present

Scenario: 外观 MenuItem 显示当前主题
  Tool: Bash
  Steps:
    1. grep -n "外观" app/(tabs)/profile.tsx
    2. grep -n "themeLabelMap" app/(tabs)/profile.tsx
    3. grep -n "subtitle.*theme" app/(tabs)/profile.tsx
  Expected Result:
    - "外观" MenuItem 存在
    - 使用 themeLabelMap 显示当前主题
  Evidence: Theme display logic present

Scenario: 退出登录打开 Modal 而非 Alert
  Tool: Bash
  Steps:
    1. grep -n "setIsLogoutModalVisible.*true" app/(tabs)/profile.tsx
    2. grep -n "LogoutConfirmModal" app/(tabs)/profile.tsx | head -3
  Expected Result:
    - 点击时设置 Modal visible
    - LogoutConfirmModal 被渲染
  Evidence: Modal integration present

Scenario: 使用 useColorScheme (ThemeProvider 已全局设置)
  Tool: Bash
  Steps:
    1. grep -n "useColorScheme" app/(tabs)/profile.tsx
    2. grep -n "ThemeProvider" app/_layout.tsx
  Expected Result:
    - Profile 使用 useColorScheme()
    - ThemeProvider 在 _layout.tsx 中包裹应用
  Evidence: Global theme system in place
```

**Commit**: YES

- Message: `feat(profile): integrate theme picker and logout modal`
- Files: `app/(tabs)/profile.tsx`
- Pre-commit: `npx tsc --noEmit` passes

---

## Commit Strategy

| After Task | Message                                                    | Files                                    | Verification     |
| ---------- | ---------------------------------------------------------- | ---------------------------------------- | ---------------- |
| 1          | `feat(hooks): add useThemePreference for theme management` | hooks/use-theme-preference.ts            | npx tsc --noEmit |
| 2          | `feat(providers): add ThemeProvider for global theme`      | components/providers/theme-provider.tsx  | npx tsc --noEmit |
| 3          | `feat(providers): add providers index exports`             | components/providers/index.ts            | npx tsc --noEmit |
| 4          | `feat(layout): add ThemeProvider to root layout`           | app/\_layout.tsx                         | npx tsc --noEmit |
| 5          | `feat(components): add LogoutConfirmModal`                 | components/user/logout-confirm-modal.tsx | npx tsc --noEmit |
| 6          | `feat(components): add ThemePickerModal`                   | components/user/theme-picker-modal.tsx   | npx tsc --noEmit |
| 7          | `feat(components): update user index exports`              | components/user/index.ts                 | npx tsc --noEmit |
| 8          | `feat(profile): integrate theme picker and logout modal`   | app/(tabs)/profile.tsx                   | npx tsc --noEmit |

---

## Success Criteria

### Verification Commands

```bash
# 1. TypeScript 检查
npx tsc --noEmit
# Expected: No errors

# 2. 关键文件存在检查
ls hooks/use-theme-preference.ts \
   components/providers/theme-provider.tsx \
   components/user/logout-confirm-modal.tsx \
   components/user/theme-picker-modal.tsx
# Expected: All files exist

# 3. 关键代码模式检查
grep -n "useThemePreference" app/(tabs)/profile.tsx
grep -n "LogoutConfirmModal" app/(tabs)/profile.tsx
grep -n "ThemePickerModal" app/(tabs)/profile.tsx
grep -n "Appearance.setColorScheme" components/providers/theme-provider.tsx
grep -n "ThemeProvider" app/_layout.tsx
# Expected: All patterns found

# 4. 导出检查
grep -n "export.*useThemePreference" hooks/use-theme-preference.ts
grep -n "LogoutConfirmModal\|ThemePickerModal" components/user/index.ts
# Expected: All exports present
```

### Final Checklist

- [x] 点击"退出登录"打开底部 Modal
- [x] 点击"外观"打开主题选择 Modal
- [x] 显示当前主题作为 subtitle
- [x] 主题切换后 300ms 动画过渡
- [x] 主题偏好持久化到 AsyncStorage
- [x] 重启应用保持用户选择
- [x] TypeScript 检查通过

---

## Post-Implementation Notes

### Testing Steps

1. 打开 Profile 页面
2. 点击"外观"，确认显示当前主题（系统/浅色/深色）
3. 选择"深色模式"，确认页面立即变暗（有动画）
4. 关闭 Modal，重新打开，确认选中"深色模式"
5. 杀死应用重新打开，确认保持深色模式
6. 选择"跟随系统"，切换系统主题，确认应用跟随变化
7. 点击"退出登录"，确认打开 Modal（非 Alert）
8. 点击"取消"关闭 Modal
9. 再次点击"退出登录"，点击"确定退出"，确认退出成功

### Known Limitations

- ✅ **全局主题已生效**：ThemeProvider 使所有页面的 `useColorScheme()` 自动返回用户选择的主题
- 无需修改其他页面代码
- 重启应用后主题保持（AsyncStorage 持久化）

### How It Works

1. **ThemeProvider** (app/\_layout.tsx) 包裹整个应用
2. 当用户切换主题时，调用 `Appearance.setColorScheme()`
3. React Native 自动更新所有组件的 `useColorScheme()` 返回值
4. 所有使用 `useColorScheme()` 的页面自动响应主题变化

---
