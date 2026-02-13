# Draft: 用户头像更换功能

## 需求确认

- 基于 `cat-image-upload-modal.tsx` 复用组件结构
- 支持默认值（当前头像）显示
- 1:1 正方形裁剪
- 上传到 `avatars` 文件夹
- 直接更新 `users.avatar_url` 字段
- 错误处理与猫咪图片上传保持一致

## 技术决策

### 1. 组件设计

- **文件**: `components/user/avatar-upload-modal.tsx`
- **与猫咪组件的区别**:
  - 添加 `defaultAvatarUrl?: string` prop
  - 使用 `useForm` 的 `defaultValues` 设置初始值
  - 标题改为"更换头像"
  - ImagePicker 使用正方形比例

### 2. Hook 设计

- **文件**: `hooks/user/use-update-user-avatar.ts`
- **模式**: 参照 `use-upload-cat-image.ts`
- **关键差异**:
  - 调用 `processAvatarImage`（正方形裁剪版）
  - 调用 `services/user.ts` 的 `updateUserAvatar`
  - invalidateQueries(["auth-user"])

### 3. Service 设计

- **文件**: `services/user.ts`（新建）
- **函数**: `updateUserAvatar(userId, avatarUrl)`
- **实现**: `supabase.from("users").update({ avatar_url }).eq("id", userId)`

### 4. 图片处理

- **文件**: `lib/upload.ts`（扩展）
- **新增**: `processAvatarImage(uri, width)`
- **逻辑**:
  - 1:1 正方形裁剪（从中心）
  - 压缩到 400x400（适合头像）
  - WebP 格式

### 5. Profile 页面修改

- **文件**: `app/(tabs)/profile.tsx`
- **修改**:
  - 头像区域添加 `TouchableOpacity` 点击事件
  - 引入 `AvatarUploadModal`
  - 传递 `user.avatar_url` 作为默认值
  - 管理 modal visible 状态

### 6. 主题配置

- **复用**: `CAT_IMAGE_UPLOAD_MODAL_THEME`（颜色一致）
- **或新建**: `AVATAR_UPLOAD_MODAL_THEME`（如果需要调整）

## 文件变更清单

1. `lib/upload.ts` - 添加 `processAvatarImage` 函数
2. `services/user.ts` - 新建，添加 `updateUserAvatar`
3. `hooks/user/use-update-user-avatar.ts` - 新建 hook
4. `hooks/user/index.ts` - 导出 hook
5. `components/user/avatar-upload-modal.tsx` - 新建组件
6. `app/(tabs)/profile.tsx` - 集成组件

## 范围边界

- **IN**: 头像上传、裁剪、更新 users 表、UI 集成
- **OUT**: 头像删除功能、多头像支持、头像审核
