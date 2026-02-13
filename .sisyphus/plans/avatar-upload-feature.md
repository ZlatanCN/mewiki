# 用户头像更换功能

## TL;DR

> **Quick Summary**: 在 Profile 页面添加头像更换功能，用户点击头像打开 Modal，选择新图片后上传至 R2 `avatars` 文件夹，通过 RPC 函数更新 `users.avatar_url` 字段。支持显示当前头像作为默认值，1:1 正方形裁剪。
>
> **Deliverables**:
>
> - **SQL**: `update_user` RPC 函数（需复制到 Supabase Dashboard）
> - `lib/upload.ts`: 增强 `processImage` 支持可选参数（正方形裁剪、自定义尺寸/质量）
> - `services/user.ts`: 新建用户服务，调用 `update_user` RPC
> - `hooks/user/use-update-user-avatar.ts`: 头像上传 hook
> - `hooks/user/index.ts`: hook 导出文件
> - `components/user/avatar-upload-modal.tsx`: 头像上传 Modal 组件
> - `app/(tabs)/profile.tsx`: 集成 Modal，添加点击头像触发逻辑
>
> **Estimated Effort**: Short (30-45 minutes)
> **Parallel Execution**: NO - 顺序执行
> **Critical Path**: SQL → lib/upload.ts → services/user.ts → hooks/user/_ → components/user/_ → profile.tsx

---

## Context

### Original Request

在 Profile 页面实现头像更换功能，复用 `cat-image-upload-modal.tsx` 的组件结构，唯一的区别是 Modal 显示当前头像作为默认值。上传至 `avatars` 文件夹，更新 `users.avatar_url` 字段。

### Interview Summary

**Key Discussions**:

- 1:1 正方形头像，尺寸由我设计 → 决策：512x512px，压缩质量 85%
- 使用 `avatars` 文件夹 → 已确认
- 显示当前头像作为默认值 → 通过 `defaultAvatarUrl` prop 实现
- 错误处理与猫咪图片上传保持一致 → 沿用 `useMessage` toast 提示
- **RPC 模式**：所有 service 调用 RPC，需创建 `update_user` 函数
- **通用 vs 专用**：创建通用 `update_user` RPC，支持未来扩展（修改 name 等）
- **processImage**：增强现有函数，不新建 `processAvatarImage`

**Technical Decisions**:

- 复用 `CAT_IMAGE_UPLOAD_MODAL_THEME`（颜色一致）
- 使用中心裁剪（不添加交互式裁剪 UI）
- 最大文件大小：5MB（比猫咪图片的 10MB 更严格）
- 旧头像文件不删除，直接覆盖

### Metis Review

**Identified Gaps** (addressed):

- **头像尺寸**: 512x512px，质量 85%
- **Edge Function 配置**: 需确认后端支持 `"avatars"` folder
- **并发处理**: 使用 `isPending` 状态禁用按钮
- **网络错误**: 显示 "网络连接失败，请检查网络后重试"
- **超大图片**: 添加事前尺寸检查

---

## Work Objectives

### Core Objective

在 Profile 页面实现完整的头像更换功能，用户点击头像区域打开上传 Modal，选择新图片后自动裁剪为正方形、压缩、上传至 R2，通过 RPC 更新数据库，并直接更新本地缓存。

### Concrete Deliverables

- **SQL**: `update_user` RPC 函数（可复制粘贴到 Supabase SQL Editor）
- `lib/upload.ts`: 增强 `processImage` 支持可选配置参数
- `services/user.ts`: 新建文件，调用 `update_user` RPC
- `hooks/user/use-update-user-avatar.ts`: 新建 hook
- `hooks/user/index.ts`: 导出文件
- `components/user/avatar-upload-modal.tsx`: 新建组件
- `app/(tabs)/profile.tsx`: 修改集成

### Definition of Done

- [ ] SQL 函数已复制到 Supabase 并执行成功 (User Responsibility)
- [x] 点击头像区域打开 Modal，显示当前头像
- [x] 选择新图片后显示预览（正方形）
- [x] 点击上传后显示 loading，完成后关闭 Modal
- [x] Profile 页面头像立即更新（setQueryData 直接更新缓存）
- [x] 网络错误、超大文件、无效格式都有友好提示

### Must Have

- `update_user` RPC 函数（支持 avatar_url 和 name 更新）
- `processImage` 增强（向后兼容，支持正方形裁剪）
- 正方形中心裁剪（512x512）
- 显示当前头像作为默认值
- 上传至 `avatars` 文件夹
- 使用 `setQueryData` 直接更新 `["auth-user"]` 缓存（避免触发重新登录风险）

### Must NOT Have (Guardrails)

- 头像历史版本管理
- 交互式裁剪 UI
- 多尺寸头像生成
- 头像删除/重置功能
- 第三方头像导入
- 测试文件

---

## Execution Strategy

### Sequential Execution

```
Step 0: SQL (update_user RPC) - 复制到 Supabase Dashboard 执行
    ↓
Step 1: lib/upload.ts (增强 processImage)
    ↓
Step 2: services/user.ts (新建，调用 RPC)
    ↓
Step 3: hooks/user/* (创建 hook 和导出)
    ↓
Step 4: components/user/* (创建 Modal 组件)
    ↓
Step 5: profile.tsx (集成组件)
```

---

## TODOs

---

### Task 0: SQL - 创建 update_user RPC 函数 ⭐ 先执行

**Status**: READY TO COPY-PASTE

**What to do**:
将以下 SQL 复制到 Supabase Dashboard 的 SQL Editor 中执行。

**SQL Code** (复制以下完整代码):

```sql
-- =============================================
-- 通用用户更新函数 (update_user) - 支持 avatar_url 和 name
-- =============================================
DROP FUNCTION IF EXISTS update_user(JSONB);
CREATE OR REPLACE FUNCTION update_user(
    p_updates JSONB
)
RETURNS SETOF public.users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_record public.users%ROWTYPE;
    v_user_id UUID;
BEGIN
    -- 1. 获取当前用户 ID
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized: 用户未登录';
    END IF;

    -- 2. 执行更新（只更新提供的字段）
    UPDATE public.users
    SET
        name = COALESCE((p_updates->>'name'), name),
        avatar_url = COALESCE((p_updates->>'avatar_url'), avatar_url),
        updated_at = NOW()
    WHERE id = v_user_id
    RETURNING * INTO v_record;

    -- 3. 返回更新后的行
    IF v_record.id IS NOT NULL THEN
        RETURN NEXT v_record;
    ELSE
        RAISE EXCEPTION 'User not found or no permission';
    END IF;
END;
$$;

-- 添加注释
COMMENT ON FUNCTION update_user(JSONB) IS '更新当前登录用户的信息（name, avatar_url）';
```

**执行后验证**:

```sql
-- 验证函数是否存在
SELECT proname, proargtypes, prorettype
FROM pg_proc
WHERE proname = 'update_user';
```

**Acceptance Criteria**:

- [ ] SQL 在 Supabase Dashboard 执行成功 (User Responsibility)
- [ ] 函数 `update_user` 出现在 Database → Functions 列表中 (User Responsibility)
- [ ] 验证查询返回函数信息 (User Responsibility)

**Commit**: NO (SQL 已在 Supabase 执行)

---

### Task 1: 增强 lib/upload.ts - processImage 支持可选参数

**What to do**:
修改 `lib/upload.ts` 中的 `processImage` 函数，添加可选配置参数 `ProcessImageOptions`，支持：

- `maxWidth`: 最大宽度（默认 1200）
- `quality`: 压缩质量（默认 0.7）
- `square`: 是否裁剪为正方形（默认 false）
- `squareSize`: 正方形尺寸（默认 512，当 square=true 时生效）

**Must NOT do**:

- 不要改变函数默认行为（向后兼容）
- 不要删除或修改现有导出

**Recommended Agent Profile**:

- **Category**: `quick`
- **Skills**: []
- **Reason**: 简单的函数增强，保持向后兼容

**Parallelization**:

- **Can Run In Parallel**: NO (depends on Task 0)
- **Sequential**: Task 1 of 5
- **Blocks**: Task 2

**References**:

**Pattern References**:

- `lib/upload.ts:52-74` - 当前 `processImage` 实现
- `lib/upload.ts:1-2` - ImageManipulator 导入

**API Documentation**:

- Expo ImageManipulator crop: `{ originX, originY, width, height }`

**WHY Each Reference Matters**:

- 当前 `processImage` 只支持 resize，需要添加 crop 支持正方形裁剪

**Implementation Requirements**:

```typescript
// 在 lib/upload.ts 中添加类型定义

type ProcessImageOptions = {
  maxWidth?: number;      // 最大宽度限制，默认 1200
  quality?: number;       // 压缩质量 0-1，默认 0.7
  square?: boolean;       // 是否裁剪为正方形，默认 false
  squareSize?: number;    // 正方形尺寸，默认 512
};

// 修改 processImage 函数签名和实现
const processImage = async (
  uri: string,
  originalWidth: number,
  originalHeight?: number,  // 新增可选参数
  options: ProcessImageOptions = {}
) => {
  const {
    maxWidth = 1200,
    quality = 0.7,
    square = false,
    squareSize = 512,
  } = options;

  // 创建操作上下文
  const context = ImageManipulator.manipulate(uri);

  if (square) {
    // 正方形裁剪模式（头像）
    const originalHeightActual = originalHeight || originalWidth;
    const minDimension = Math.min(originalWidth, originalHeightActual);
    const originX = (originalWidth - minDimension) / 2;
    const originY = (originalHeightActual - minDimension) / 2;

    // 先裁剪为正方形（从中心）
    context.crop({
      originX,
      originY,
      width: minDimension,
      height: minDimension,
    });

    // 再 resize 到目标尺寸
    context.resize({ width: squareSize, height: squareSize });
  } else {
    // 原有逻辑：非正方形模式（猫咪图片）
    if (originalWidth > maxWidth) {
      context.resize({ width: maxWidth });
    }
  }

  // 渲染和保存
  const renderedImage = await context.renderAsync();
  const result = await renderedImage.saveAsync({
    compress: quality,
    format: SaveFormat.WEBP,
  });

  return {
    ...result,
    type: "image/webp",
  };
};

// 更新导出
type { ProcessImageOptions };  // 新增类型导出
export { getSignedUploadUrl, uploadToR2, processImage };
```

**Usage Examples**:

```typescript
// 猫咪图片（原有用法，向后兼容）
const processed = await processImage(fileUri, originalWidth);

// 头像（新用法，正方形裁剪）
const processed = await processImage(fileUri, originalWidth, originalHeight, {
  square: true,
  squareSize: 512,
  quality: 0.85,
});
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: processImage 支持可选参数
  Tool: Bash
  Steps:
    1. grep -n "ProcessImageOptions" lib/upload.ts
    2. grep -n "square" lib/upload.ts
    3. grep -n "crop" lib/upload.ts
  Expected Result:
    - ProcessImageOptions 类型定义存在
    - square 参数处理逻辑存在
    - crop 方法调用存在
  Evidence: grep output

Scenario: 向后兼容 - 默认行为不变
  Tool: Bash
  Steps:
    1. grep -A20 "const processImage" lib/upload.ts | grep "maxWidth"
    2. grep -A20 "const processImage" lib/upload.ts | grep "1200"
  Expected Result:
    - maxWidth 默认值为 1200
    - 与原有猫咪图片处理一致
  Evidence: Default values match

Scenario: 类型导出正确
  Tool: Bash
  Steps:
    1. grep -n "export.*ProcessImageOptions" lib/upload.ts
    2. grep -n "export.*processImage" lib/upload.ts
  Expected Result:
    - ProcessImageOptions 类型被导出
    - processImage 函数被导出
  Evidence: Export statements present
```

**Commit**: YES

- Message: `feat(upload): enhance processImage with optional square cropping`
- Files: `lib/upload.ts`
- Pre-commit: `bun check` passes

---

### Task 2: 新建 services/user.ts - 调用 update_user RPC

**What to do**:
创建 `services/user.ts` 文件，添加 `updateUserAvatar` 和 `updateUserName` 函数，调用 `update_user` RPC。

**Must NOT do**:

- 不要直接 UPDATE users 表（必须使用 RPC）
- 不要添加其他用户相关函数（保持范围最小）

**Recommended Agent Profile**:

- **Category**: `quick`
- **Skills**: []
- **Reason**: 简单的 RPC 调用，参考 auth.ts 模式

**Parallelization**:

- **Can Run In Parallel**: NO (depends on Task 1)
- **Sequential**: Task 2 of 5
- **Blocks**: Task 3

**References**:

**Pattern References**:

- `services/auth.ts:15-17` - supabase.rpc 调用方式
- `services/cats.ts:49-59` - update_cat RPC 调用模式

**WHY Each Reference Matters**:

- `services/cats.ts:49-59` 展示了如何调用 update\_\* RPC 并处理返回结果

**Implementation Requirements**:

```typescript
// services/user.ts
import { supabase } from "@/lib/supabase";

/**
 * 更新用户头像
 * @param avatarUrl - 新头像的公开 URL
 */
const updateUserAvatar = async (avatarUrl: string) => {
  const { data, error } = await supabase.rpc("update_user", {
    p_updates: { avatar_url: avatarUrl },
  });

  if (error) {
    throw new Error("更新头像失败：" + error.message);
  }

  return data?.[0];
};

/**
 * 更新用户昵称
 * @param name - 新昵称
 */
const updateUserName = async (name: string) => {
  const { data, error } = await supabase.rpc("update_user", {
    p_updates: { name },
  });

  if (error) {
    throw new Error("更新昵称失败：" + error.message);
  }

  return data?.[0];
};

export { updateUserAvatar, updateUserName };
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: updateUserAvatar 函数正确调用 RPC
  Tool: Bash
  Steps:
    1. grep -n "supabase.rpc" services/user.ts
    2. grep -n "update_user" services/user.ts
    3. grep -n "avatar_url" services/user.ts
  Expected Result:
    - 使用 supabase.rpc 调用
    - 调用 update_user 函数
    - 传递 avatar_url 参数
  Evidence: Function implementation correct

Scenario: 两个函数都导出
  Tool: Bash
  Steps:
    1. grep -n "export.*updateUserAvatar" services/user.ts
    2. grep -n "export.*updateUserName" services/user.ts
  Expected Result:
    - updateUserAvatar 被导出
    - updateUserName 被导出
  Evidence: Export statements present
```

**Commit**: YES

- Message: `feat(services): add user service with RPC calls`
- Files: `services/user.ts`
- Pre-commit: `bun check` passes

---

### Task 3: 新建 hooks/user/\* - 头像上传 hook

**What to do**:

1. 创建 `hooks/user/` 目录
2. 创建 `hooks/user/use-update-user-avatar.ts` hook
3. 创建 `hooks/user/index.ts` 导出文件

Hook 调用增强后的 `processImage`（带 square 选项）和 `updateUserAvatar`。

**Must NOT do**:

- 不要添加其他 user hooks
- 不要直接在 hook 中显示 toast

**Recommended Agent Profile**:

- **Category**: `quick`
- **Skills**: []
- **Reason**: 参考 use-upload-cat-image.ts 模式

**Parallelization**:

- **Can Run In Parallel**: NO (depends on Task 2)
- **Sequential**: Task 3 of 5
- **Blocks**: Task 4

**References**:

**Pattern References**:

- `hooks/cat/use-upload-cat-image.ts:1-64` - 核心参考模式
- `hooks/cat/use-upload-cat-image.ts:17-55` - mutationFn 结构

**Implementation Requirements**:

```typescript
// hooks/user/use-update-user-avatar.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { supabase } from "@/lib/supabase";
import { getSignedUploadUrl, uploadToR2, processImage } from "@/lib/upload";
import { updateUserAvatar } from "@/services/user";

type UploadAvatarInput = {
  fileUri: string;
  fileSize: number;
  width?: number;
  height?: number;
};

const useUpdateUserAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      fileUri,
      fileSize,
      width,
      height,
    }: UploadAvatarInput) => {
      // 获取图片尺寸
      let originalWidth = width;
      let originalHeight = height;

      if (!originalWidth || !originalHeight) {
        const size = await new Promise<{ width: number; height: number }>(
          (resolve, reject) => {
            Image.getSize(
              fileUri,
              (w, h) => resolve({ width: w, height: h }),
              reject,
            );
          },
        );
        originalWidth = size.width;
        originalHeight = size.height;
      }

      // 1. 处理图片（正方形裁剪 + 压缩）
      const processed = await processImage(
        fileUri,
        originalWidth,
        originalHeight,
        {
          square: true,
          squareSize: 512,
          quality: 0.85,
        },
      );

      // 2. 获取签名上传 URL
      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        processed.type,
        fileSize,
        "avatars",
      );

      // 3. 上传到 R2
      await uploadToR2(signedUrl, processed.uri, processed.type);

      // 4. 通过 RPC 更新数据库
      await updateUserAvatar(publicUrl);

      return { publicUrl };
    },
    onSuccess: async (data) => {
      // 直接更新缓存，避免触发重新获取（防止潜在的 signOut 风险）
      // 使用 setQueryData 而不是 invalidateQueries，因为：
      // 1. 我们已经知道新的 avatar_url，无需重新 RPC 查询
      // 2. invalidateQueries 会重新调用 getCurrentUser，其中包含 get_current_user_profile RPC
      // 3. 如果 RPC 返回空（幽灵 session），会触发 signOut 强制登出
      queryClient.setQueryData(["auth-user"], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          avatar_url: data.publicUrl,
        };
      });
    },
  });
};

export { useUpdateUserAvatar };
export type { UploadAvatarInput };
```

```typescript
// hooks/user/index.ts
export * from "./use-update-user-avatar";
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios:**

```
Scenario: Hook 正确调用增强的 processImage
  Tool: Bash
  Steps:
    1. grep -n "processImage" hooks/user/use-update-user-avatar.ts
    2. grep -n "square: true" hooks/user/use-update-user-avatar.ts
    3. grep -n "squareSize: 512" hooks/user/use-update-user-avatar.ts
  Expected Result:
    - 调用 processImage 时传入 square: true
    - squareSize 设置为 512
    - quality 设置为 0.85
  Evidence: Options match requirements

Scenario: Hook 使用 setQueryData 更新缓存
  Tool: Bash
  Steps:
    1. grep -n "updateUserAvatar" hooks/user/use-update-user-avatar.ts
    2. grep -n "setQueryData.*auth-user" hooks/user/use-update-user-avatar.ts
    3. grep -n "avatar_url.*data.publicUrl" hooks/user/use-update-user-avatar.ts
  Expected Result:
    - 调用 updateUserAvatar（RPC 封装）
    - 使用 setQueryData 直接更新 auth-user 缓存
    - 更新 avatar_url 字段为新的 publicUrl
  Evidence: setQueryData usage present
```

**Commit**: YES

- Message: `feat(hooks): add useUpdateUserAvatar hook`
- Files: `hooks/user/use-update-user-avatar.ts`, `hooks/user/index.ts`
- Pre-commit: `bun check` passes

---

### Task 4: 新建 components/user/avatar-upload-modal.tsx

**What to do**:
创建 `components/user/avatar-upload-modal.tsx` 组件，基于 `CatImageUploadModal` 结构，主要区别：

1. 添加 `defaultAvatarUrl` prop 用于显示当前头像
2. 修改标题和副标题
3. ImagePicker 使用正方形比例
4. 使用 `useUpdateUserAvatar` hook

**Recommended Agent Profile**:

- **Category**: `visual-engineering`
- **Skills**: [`frontend-ui-ux`]

**Parallelization**:

- **Can Run In Parallel**: NO (depends on Task 3)
- **Sequential**: Task 4 of 5
- **Blocks**: Task 5

**References**:

- `components/cat/cat-image-upload-modal.tsx:1-225` - 主要参考

**Implementation Requirements**:

```typescript
// components/user/avatar-upload-modal.tsx
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePicker, useMessage } from "@/components/ui";
import { CAT_IMAGE_UPLOAD_MODAL_THEME } from "@/constants/theme";
import { useUpdateUserAvatar } from "@/hooks/user";
import { UploadImageForm, uploadImageSchema } from "@/lib/validations";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type AvatarUploadModalProps = {
  visible: boolean;
  onClose: () => void;
  defaultAvatarUrl?: string | null;
};

const AvatarUploadModal = ({
  visible,
  onClose,
  defaultAvatarUrl,
}: AvatarUploadModalProps) => {
  const message = useMessage();
  const uploadMutation = useUpdateUserAvatar();
  const colorScheme = useColorScheme();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadImageForm>({
    resolver: zodResolver(uploadImageSchema),
    defaultValues: defaultAvatarUrl
      ? {
          image: {
            uri: defaultAvatarUrl,
            type: "image/webp",
            size: 0,
            width: 512,
            height: 512,
          },
        }
      : undefined,
  });

  const theme =
    colorScheme === "dark"
      ? CAT_IMAGE_UPLOAD_MODAL_THEME.dark
      : CAT_IMAGE_UPLOAD_MODAL_THEME.light;

  const onConfirm = async (data: UploadImageForm) => {
    if (data.image.uri === defaultAvatarUrl) {
      handleClose();
      return;
    }

    await notificationAsync(NotificationFeedbackType.Success);
    uploadMutation.mutate(
      {
        fileUri: data.image.uri,
        fileSize: data.image.size,
        width: data.image.width,
        height: data.image.height,
      },
      {
        onSuccess: () => {
          message.success("头像更换成功");
          handleClose();
        },
        onError: (error: any) => {
          message.error(error.message || "上传失败，请重试");
        },
      }
    );
  };

  const handleClose = () => {
    if (!uploadMutation.isPending) {
      reset();
      onClose();
    }
  };

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={handleClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.container}
        >
          <Pressable
            style={[styles.content, { backgroundColor: theme.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.inputPlaceholder + "4D" },
              ]}
            />

            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                更换头像
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.inputPlaceholder }]}
              >
                选择一张新照片作为你的头像
              </Text>
            </View>

            <View style={styles.inputWrapper}>
              <Controller
                control={control}
                name={"image"}
                render={({ field: { onChange, value } }) => (
                  <ImagePicker
                    borderRadius={16}
                    disabled={uploadMutation.isPending}
                    hasError={!!errors.image}
                    height={SCREEN_WIDTH - 48}
                    placeholderSubtitle="支持 JPG/PNG 格式，最大 5MB"
                    placeholderTitle="点击更换头像"
                    rePickText="重选"
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
              {errors.image && (
                <Text
                  style={[styles.errorText, { color: theme.inputBorderError }]}
                >
                  {errors.image.message}
                </Text>
              )}
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                disabled={uploadMutation.isPending}
                style={[styles.btn, { backgroundColor: theme.cancelButton }]}
                onPress={handleClose}
              >
                <Text style={[styles.btnText, { color: theme.cancelText }]}>
                  取消
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={uploadMutation.isPending}
                style={[
                  styles.btn,
                  styles.confirmBtn,
                  {
                    backgroundColor: uploadMutation.isPending
                      ? theme.buttonDisabled
                      : theme.confirmButton,
                  },
                ]}
                onPress={handleSubmit(onConfirm)}
              >
                <Text style={[styles.btnText, { color: theme.confirmText }]}>
                  {uploadMutation.isPending ? (
                    <ActivityIndicator color={theme.confirmText} />
                  ) : (
                    "确认更换"
                  )}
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
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  dragHandle: {
    alignSelf: "center",
    borderRadius: 3,
    height: 5,
    marginBottom: 20,
    width: 36,
  },
  errorText: {
    bottom: -18,
    fontSize: 12,
    fontWeight: "500",
    left: 8,
    position: "absolute",
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  header: { alignItems: "center", marginBottom: 24 },
  inputWrapper: {
    position: "relative",
  },
  overlay: { flex: 1, justifyContent: "flex-end" },
  subtitle: { fontSize: 13, marginTop: 4 },
  title: { fontSize: 18, fontWeight: "800" },
});

export { AvatarUploadModal };
```

**Commit**: YES

- Message: `feat(components): add AvatarUploadModal for avatar change`
- Files: `components/user/avatar-upload-modal.tsx`
- Pre-commit: `bun check` passes

---

### Task 5: 修改 app/(tabs)/profile.tsx - 集成 Modal

**What to do**:
修改 `app/(tabs)/profile.tsx`：

1. 添加 `useState` 管理 Modal 显示状态
2. 头像区域添加 `TouchableOpacity` 点击事件
3. 引入 `AvatarUploadModal` 组件
4. 传递 `user.avatar_url` 作为 `defaultAvatarUrl`

**Recommended Agent Profile**:

- **Category**: `quick`
- **Skills**: []

**Parallelization**:

- **Can Run In Parallel**: NO (depends on Task 4)
- **Sequential**: Task 5 of 5 (final)

**Implementation Requirements**:

```typescript
// 修改：添加导入
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  useColorScheme,
  TouchableOpacity,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useLogout } from "@/hooks/auth/use-logout";
import { PROFILE_THEME } from "@/constants/theme";
import { MenuItem } from "@/components/ui";
import { useUser } from "@/hooks/user";
import { AvatarUploadModal } from "@/components/user/avatar-upload-modal";

const ProfilePage = () => {
  const { mutate: logout } = useLogout();
  const { data: user } = useUser();
  const colorScheme = useColorScheme();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const colors =
    colorScheme === "dark" ? PROFILE_THEME.dark : PROFILE_THEME.light;

  const handleLogout = () => {
    Alert.alert("退出登录", "确定要退出登录吗？", [
      { text: "取消", style: "cancel" },
      { text: "确定", onPress: () => logout() },
    ]);
  };

  const handleAvatarPress = () => {
    setIsModalVisible(true);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: colors.container }]}
    >
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.avatarContainer,
            {
              borderColor: colors.iconHighlight + "20",
              backgroundColor: colors.avatarBg,
              shadowColor: colors.shadow,
            },
          ]}
          onPress={handleAvatarPress}
        >
          {user?.avatar_url ? (
            <Image
              contentFit="cover"
              source={user?.avatar_url}
              style={styles.avatar}
              transition={300}
            />
          ) : (
            <Ionicons color={colors.iconHighlight} name="paw" size={40} />
          )}

          <View
            style={[
              styles.editIconContainer,
              { backgroundColor: colors.iconHighlight },
            ]}
          >
            <Ionicons color="#ffffff" name="camera" size={14} />
          </View>
        </TouchableOpacity>

        <Text style={[styles.username, { color: colors.title }]}>
          {user?.name || "Mewiki 用户"}
        </Text>
        <Text style={[styles.userEmail, { color: colors.subtitle }]}>
          欢迎来到猫咪保护社区
        </Text>
      </View>

      <View style={styles.section}>
        <MenuItem
          destructive
          isLast
          icon="log-out"
          title="退出登录"
          onPress={handleLogout}
        />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.versionText, { color: colors.subtitle + "60" }]}>
          Version 1.0.0 (Beta)
        </Text>
      </View>

      <AvatarUploadModal
        defaultAvatarUrl={user?.avatar_url}
        onClose={() => setIsModalVisible(false)}
        visible={isModalVisible}
      />
    </ScrollView>
  );
};

// 添加 editIconContainer 样式到 StyleSheet
const styles = StyleSheet.create({
  // ... 其他样式保持不变 ...
  editIconContainer: {
    alignItems: "center",
    borderRadius: 14,
    bottom: 0,
    height: 28,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    width: 28,
  },
});

export default ProfilePage;
```

**Commit**: YES

- Message: `feat(profile): integrate AvatarUploadModal for avatar change`
- Files: `app/(tabs)/profile.tsx`
- Pre-commit: `bun check` passes

---

## Commit Strategy

| After Task | Message                                                            | Files                  | Verification           |
| ---------- | ------------------------------------------------------------------ | ---------------------- | ---------------------- |
| 0          | (SQL executed in Supabase)                                         | -                      | Dashboard verification |
| 1          | `feat(upload): enhance processImage with optional square cropping` | lib/upload.ts          | bun check              |
| 2          | `feat(services): add user service with RPC calls`                  | services/user.ts       | bun check              |
| 3          | `feat(hooks): add useUpdateUserAvatar hook`                        | hooks/user/\*          | bun check              |
| 4          | `feat(components): add AvatarUploadModal for avatar change`        | components/user/\*     | bun check              |
| 5          | `feat(profile): integrate AvatarUploadModal for avatar change`     | app/(tabs)/profile.tsx | bun check              |

---

## Success Criteria

### Pre-Implementation

- [ ] Task 0 SQL 在 Supabase Dashboard 执行成功 (User Responsibility)
- [ ] 函数 `update_user` 出现在 Database → Functions 列表中 (User Responsibility)

### Implementation Verification

```bash
# 1. TypeScript 检查
bun check
# Expected: No errors

# 2. 关键文件存在检查
ls lib/upload.ts services/user.ts hooks/user/use-update-user-avatar.ts \
   hooks/user/index.ts components/user/avatar-upload-modal.tsx
# Expected: All files exist

# 3. 关键代码模式检查
grep -n "square" lib/upload.ts
grep -n "update_user" services/user.ts
grep -n "useUpdateUserAvatar" hooks/user/use-update-user-avatar.ts
grep -n "AvatarUploadModal" components/user/avatar-upload-modal.tsx
grep -n "AvatarUploadModal" app/(tabs)/profile.tsx
# Expected: All patterns found

# 4. 导出检查
grep -n "export.*ProcessImageOptions" lib/upload.ts
grep -n "export.*updateUserAvatar" services/user.ts
grep -n "export.*useUpdateUserAvatar" hooks/user/index.ts
grep -n "export.*AvatarUploadModal" components/user/avatar-upload-modal.tsx
# Expected: All exports present
```

---

## Post-Implementation Notes

### Testing Checklist

1. SQL 已在 Supabase Dashboard 执行 ✓
2. 登录应用，进入 Profile 页面
3. 点击头像区域，确认 Modal 打开并显示当前头像
4. 选择一张新图片，确认预览显示为正方形
5. 点击"确认更换"，确认 loading 状态和成功提示
6. 确认 Modal 关闭且 Profile 页面头像已更新
7. 测试网络断开时的错误提示
8. 测试选择 5MB+ 大文件时的错误提示

### Known Limitations

- 使用中心裁剪，不支持用户自定义裁剪区域
- 旧头像文件保留在 R2 中
- 无头像删除/重置功能
- 不支持 HEIC 格式

### SQL Backup

如果以后需要修改 `update_user` 函数，使用以下模板：

```sql
-- 修改函数前总是先 DROP
DROP FUNCTION IF EXISTS update_user(JSONB);

-- 然后重新 CREATE OR REPLACE FUNCTION
CREATE OR REPLACE FUNCTION update_user(
    p_updates JSONB
)
RETURNS SETOF public.users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
-- ... 新的实现 ...
$$;
```
