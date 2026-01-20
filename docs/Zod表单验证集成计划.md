# Zod + React Hook Form 表单验证集成计划

## 目标

集成 Zod + React Hook Form 替代手写的表单验证逻辑，实现：

- 实时验证（输入即验证）
- 集中管理验证规则
- 类型安全的表单处理

## 状态

| 步骤                    | 状态      |
| ----------------------- | --------- |
| 1. 安装依赖             | ✅ 已完成 |
| 2. 创建验证 Schema 文件 | ✅ 已完成 |
| 3. 修改 Login 页面      | ✅ 已完成 |
| 4. 修改 Register 页面   | ✅ 已完成 |

---

## 完成的改动

### 1. 安装依赖

```bash
npm install zod react-hook-form @hookform/resolvers
```

### 2. 创建验证 Schema 文件

**文件**: `lib/validations.ts` (新建)

- 定义 `loginSchema`: email + password
- 定义 `registerSchema`: email + password + confirmPassword（带密码一致性验证）
- 导出类型：`LoginForm` 和 `RegisterForm`

### 3. 重构 Login 页面

**文件**: `app/(auth)/login.tsx`

**改动**:

- 移除 `LoginPageState` 类型
- 移除 `validateField` 函数
- 移除 `updateField` 函数
- 移除 `hasError` 函数
- 移除 `getErrorText` 函数
- 用 `useForm` + `Controller` 替代 `useState`
- 两个输入框用 Controller 包装
- 实时验证：`mode: "onChange"`

### 4. 重构 Register 页面

**文件**: `app/(auth)/register.tsx`

**改动**:

- 同 Login 页面
- 新增第三个 Controller（confirmPassword）

---

## 改动对比

|          | 修改前（useState） | 修改后（React Hook Form） |
| -------- | ------------------ | ------------------------- |
| 代码行数 | ~300 行            | ~200 行                   |
| 实时验证 | 手写               | 内置 `mode: "onChange"`   |
| 错误处理 | 手动管理           | 自动管理                  |
| 类型安全 | 一般               | 完美（Zod 推导）          |

---

## React Hook Form 关键概念

| 概念               | 说明                    |
| ------------------ | ----------------------- |
| `useForm`          | 创建表单 hook           |
| `control`          | Controller 用的控制对象 |
| `handleSubmit`     | 提交处理函数，自动验证  |
| `formState.errors` | 错误信息对象            |
| `mode: "onChange"` | 实时验证模式            |
| `zodResolver`      | Zod 适配器              |

---

## 改动清单

| 文件                      | 状态                 |
| ------------------------- | -------------------- |
| `lib/validations.ts`      | ✅ 已创建（25 行）   |
| `app/(auth)/login.tsx`    | ✅ 已重构（~180 行） |
| `app/(auth)/register.tsx` | ✅ 已重构（~200 行） |

---

## 预期效果

- ✅ 输入时实时显示错误提示
- ✅ 提交按钮只在验证通过后可用
- ✅ 验证逻辑集中管理
- ✅ 类型安全保障
- ✅ 代码更简洁（减少 ~100 行）
