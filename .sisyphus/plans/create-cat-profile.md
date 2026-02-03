# 用户创建猫咪档案功能计划

## TL;DR

> **目标**: 让用户可以创建新的猫咪档案并上传一张猫咪照片
>
> **核心流程**: Modal表单 → 填写信息 → 选择照片 → 上传照片 → 创建猫咪记录 → 关联照片
>
> **交付物**:
>
> - 新增猫咪Modal组件 (components/cat/add-cat-modal.tsx)
> - 创建猫咪service函数 (services/cats.ts 中添加 createCat)
> - 创建猫咪Hook (hooks/cat/use-create-cat.ts)
> - Zod验证Schema (lib/validations.ts 中添加)
> - 在首页添加"添加猫咪"入口
>
> **Estimated Effort**: Medium (~4-6小时)
> **Parallel Execution**: NO - 有顺序依赖
> **Critical Path**: Modal UI → Service → Hook → Integration

---

## Context

### 原始需求

用户希望添加一个"用户上传猫咪"功能，作为上线前最后一个重要的大模块。

### 需求澄清结果

- ✅ **功能**: 创建新猫咪档案（不是上传图片到已有猫）
- ✅ **照片**: 限定一张，必须上传
- ✅ **审核**: 不需要，立即可见
- ✅ **字段**: 根据业务逻辑决定

### 现有技术基础

- 图片上传功能已存在（`useUploadCatImage`, `upload.ts`）
- Modal模式已建立（`add-tag-modal.tsx` 作为参考）
- Form模式已建立（Zod + React Hook Form）
- Supabase RPC函数已存在（`add_cat_image`）
- **无测试配置** - 需采用手动验证策略

---

## Work Objectives

### Core Objective

实现用户创建新猫咪档案的完整功能，包括表单填写、照片上传、数据持久化。

### Concrete Deliverables

1. `components/cat/add-cat-modal.tsx` - 创建猫咪Modal组件
2. `services/cats.ts` - 添加 `createCat` 函数
3. `hooks/cat/use-create-cat.ts` - 创建猫咪Hook
4. `lib/validations.ts` - 添加猫咪创建验证schema
5. `app/(tabs)/home/index.tsx` - 添加"添加猫咪"入口按钮
6. 可能需要：`app/(tabs)/home/_layout.tsx` - 添加Modal到Stack

### Definition of Done

- [x] 用户可以从首页点击"添加猫咪"打开Modal
- [x] Modal包含：名字、品种、性别、是否绝育、位置、描述、照片（全部7项）
- [x] 所有字段都有验证，不能为空
- [x] 品种选择使用下拉列表（12种选项）
- [x] 包含照片选择区域（必须选一张才能提交）
- [x] 表单验证实时生效（Zod + React Hook Form）
- [x] 提交后先上传照片，再创建猫咪记录，再关联照片
- [x] 成功后跳转到猫咪详情页或刷新首页列表
- [x] 所有错误情况有适当的错误提示

### Must Have

- 表单字段（全部必选）：
  1. 名字 (name)
  2. 品种 (breed) - 12种选项下拉选择
  3. 性别 (gender) - male/female/unknown
  4. 是否绝育 (is_neutered) - boolean
  5. 位置 (location_name) - 在哪里发现/看到这只猫
  6. 描述 (description) - 关于这只猫的描述
  7. 照片 (photo) - 限定一张
- 表单验证：所有字段必填
- 品种选项：dragonLi, gingerTabby, tuxedoCat, calicoCat, tortoiseshellCat, pureWhite, pureBlack, shandongLion, auspiciousBlack, jianzhouQuadEar, yellowTabby, mixedBreed
- 照片上传流程完整（选择 → 上传 → 关联）
- 成功后更新React Query缓存

### Must NOT Have (Guardrails)

- ❌ 不要添加多张照片上传（限定一张）
- ❌ 不要添加审核功能（立即可见）
- ❌ 不要修改现有猫咪图片上传功能
- ❌ 不要创建新的Edge Function（使用现有的`add_cat_image`）
- ❌ 不要把任何字段设为可选（全部7项都是必填）
- ❌ **禁止硬编码颜色** - 所有颜色必须从theme文件引入
- ❌ **禁止分散的useState** - 必须使用单一state对象管理所有表单状态

---

## Verification Strategy

### Test Decision

- **Infrastructure exists**: NO
- **User wants tests**: NO（项目无测试配置，采用手动验证）
- **QA approach**: Manual verification via Playwright browser automation

### Manual Verification Plan

**Task 1 验证 (Modal组件)**:

1. 启动应用: `bun start`
2. 打开首页，检查"添加猫咪"按钮是否存在
3. 点击按钮，Modal是否从底部弹出
4. 检查Modal是否包含所有字段（名字、品种、性别、是否绝育、位置、描述、照片）
5. 点击背景或关闭按钮，Modal是否正确关闭
6. 拍照验证：使用Playwright截图 `.sisyphus/evidence/task-1-modal.png`

**Task 2 验证 (表单验证)**:

1. 打开创建猫咪Modal
2. 不填任何内容直接提交，检查是否显示验证错误
3. 只填写名字，检查性别和照片的验证错误
4. 填写所有必填项，验证通过
5. 拍照验证：截图 `.sisyphus/evidence/task-2-validation.png`

**Task 3 验证 (完整流程)**:

1. 打开Modal，填写完整信息
2. 选择一张照片（从相册）
3. 点击提交，观察loading状态
4. 成功后检查是否跳转或刷新列表
5. 进入数据库或猫咪列表，验证新猫是否出现
6. 验证照片是否正确显示
7. 拍照验证：截图 `.sisyphus/evidence/task-3-success.png`

**Task 4 验证 (错误处理)**:

1. 模拟网络错误（关闭WiFi），提交表单，检查错误提示
2. 选择过大照片（>10MB），检查是否有大小验证
3. 拍照验证：截图 `.sisyphus/evidence/task-4-error.png`

---

## Execution Strategy

### Sequential Dependencies

```
Wave 1 (Start Immediately):
└── Task 1: 创建验证Schema和Service函数
    - 无依赖，可独立开发

Wave 2 (After Wave 1):
└── Task 2: 创建React Query Hook
    - 依赖: Task 1 (需要service函数)

Wave 3 (After Wave 2):
├── Task 3: 创建Modal组件
│   - 依赖: Task 2 (需要hook)
│   - 同时需要参考现有Modal模式
└── Task 4: 创建Theme配置 (可与Task 3并行)
    - 依赖: 无（theme是独立的）

Wave 4 (After Wave 3):
└── Task 5: 集成到首页
    - 依赖: Task 3 (需要Modal组件) 和 Task 4 (需要theme)

Critical Path: Task 1 → Task 2 → Task 3 → Task 5
```

### Agent Dispatch Summary

| Wave | Tasks     | Recommended Agent Profile                                                           |
| ---- | --------- | ----------------------------------------------------------------------------------- |
| 1    | Task 1    | `category="quick"` + `skills=["building-native-ui"]`                                |
| 2    | Task 2    | `category="quick"` + `skills=["native-data-fetching"]`                              |
| 3    | Task 3, 4 | `category="visual-engineering"` + `skills=["building-native-ui", "frontend-ui-ux"]` |
| 4    | Task 5    | `category="quick"` + `skills=["building-native-ui"]`                                |

---

## TODOs

### Task 1: 创建验证Schema和Service函数

**What to do**:

1. 在 `lib/validations.ts` 添加猫咪创建验证schema
2. 在 `services/cats.ts` 添加 `createCat` 函数

**Must NOT do**:

- 不要修改现有的猫咪相关函数
- 不要删除或更改任何现有schema

**Recommended Agent Profile**:

- **Category**: `quick` - 简单CRUD操作
- **Skills**: `building-native-ui` - 了解项目结构

**Parallelization**:

- **Can Run In Parallel**: YES - 可以完全并行开发这两个文件
- **Parallel Group**: Wave 1 (与Task 1本身的其他部分)
- **Blocks**: Task 2
- **Blocked By**: None

**References**:

**Pattern References**:

- `lib/validations.ts:tagSchema` - 参考Tag表单验证模式
- `services/cats.ts:updateCat` - 参考更新猫咪的RPC调用模式
- `types/database.types.ts:cats.Insert` - 查看cats表的插入类型

**API/Type References**:

- `types/cat.ts:CatGender` - 性别枚举类型
- `types/database.types.ts:162-214` - cats表的完整类型定义

**Acceptance Criteria**:

**Schema验证** (lib/validations.ts):

```typescript
const createCatSchema = z.object({
  name: z.string().min(1, "请填写猫咪名字").max(50, "名字最多50个字符"),
  breed: z.enum(
    [
      "dragonLi",
      "gingerTabby",
      "tuxedoCat",
      "calicoCat",
      "tortoiseshellCat",
      "pureWhite",
      "pureBlack",
      "shandongLion",
      "auspiciousBlack",
      "jianzhouQuadEar",
      "yellowTabby",
      "mixedBreed",
    ],
    {
      message: "请选择猫咪品种",
    },
  ),
  gender: z.enum(["male", "female", "unknown"], {
    message: "请选择性别",
  }),
  is_neutered: z.boolean(),
  location_name: z
    .string()
    .min(1, "请填写位置信息")
    .max(100, "位置名称最多100字符"),
  description: z.string().min(1, "请填写描述").max(500, "描述最多500字"),
});

type CreateCatForm = z.infer<typeof createCatSchema>;

export { createCatSchema, CreateCatForm };
```

**Service函数** (services/cats.ts):

```typescript
// ✅ 好品味：Service层只管数据组装，认证/推导逻辑交给RPC函数
const createCat = async (data: {
  name: string;
  breed: string;
  gender: string;
  is_neutered: boolean;
  location_name: string;
  description: string;
  campus_id: string; // 从当前用户session获取（必须）
}) => {
  const { data: result, error } = await supabase.rpc("create_cat", {
    p_name: data.name,
    p_breed: data.breed,
    p_gender: data.gender,
    p_is_neutered: data.is_neutered,
    p_location_name: data.location_name,
    p_description: data.description,
    p_campus_id: data.campus_id,
    // ✅ RPC函数自动处理：
    // - university_id（从campus_id推导）
    // - created_by（从auth.uid()获取）
    // - status（默认'campus'）
    // - last_active_at（设置为NOW()置顶）
  });

  if (error) throw error;
  return result[0]; // 返回创建的猫咪记录
};
```

✅ **RPC函数已就绪**: `create_cat` 函数已在Supabase中创建，具备以下特性：

- **自动认证**: 从 `auth.uid()` 获取当前用户ID作为 `created_by`
- **自动推导**: 从 `campus_id` 自动推导 `university_id`
- **自动置顶**: 设置 `last_active_at = NOW()` 让新猫出现在列表顶部
- **输入清理**: 使用 `TRIM()` 清理名字、位置、描述的前后空格
- **默认值**: `status` 默认为 `'campus'`

**验证步骤**:

```bash
# 验证类型检查通过
bun tsc --noEmit

# 验证文件可以导入
bun -e "import { createCatSchema } from './lib/validations'; console.log('Schema imported successfully')"
```

**Commit**: YES

- Message: `feat(validation): add create cat schema and service function`
- Files: `lib/validations.ts`, `services/cats.ts`
- Pre-commit: `bun tsc --noEmit`

---

### Task 2: 创建React Query Hook

**What to do**:
创建 `hooks/cat/use-create-cat.ts`，包含：

1. 创建猫咪的mutation hook
2. 上传照片的mutation hook（复用现有逻辑）
3. 组合hook处理完整流程

**Must NOT do**:

- 不要重新实现上传逻辑（复用 `lib/upload.ts`）
- 不要修改现有的 `useUploadCatImage`（那是给已有猫咪用的）

**Recommended Agent Profile**:

- **Category**: `quick` - 基于现有模式创建hook
- **Skills**: `native-data-fetching` - 了解React Query模式

**Parallelization**:

- **Can Run In Parallel**: NO
- **Blocked By**: Task 1 (需要createCat service函数)
- **Blocks**: Task 3

**References**:

**Pattern References**:

- `hooks/cat/use-add-cat-tag.ts` - 参考mutation hook模式
- `hooks/cat/use-upload-cat-image.ts` - 参考照片上传模式
- `lib/upload.ts:getSignedUploadUrl` - 上传工具函数
- `lib/upload.ts:uploadToR2` - R2上传函数

**Acceptance Criteria**:

**Hook结构**:

```typescript
// hooks/cat/use-create-cat.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCat } from "@/services/cats";
import { getSignedUploadUrl, uploadToR2 } from "@/lib/upload";
import { supabase } from "@/lib/supabase";
import { CreateCatForm } from "@/lib/validations";

// ✅ 好品味：从Zod schema推断表单类型，然后扩展照片相关字段
// 这样表单字段改动时，这里自动同步，不需要手动维护两份类型
type CreateCatInput = CreateCatForm & {
  photoUri: string;
  photoType: string;
  photoSize: number;
  photoWidth?: number;
  photoHeight?: number;
  campus_id: string; // 从当前用户session获取（必须）
  // ❌ 不需要传这些了：RPC函数自动处理
  // university_id: 从campus_id推导
  // created_by: 从auth.uid()获取
};

const useCreateCat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateCatInput) => {
      // Step 1: 上传照片
      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        input.photoType,
        input.photoSize,
        "cats",
      );
      await uploadToR2(signedUrl, input.photoUri, input.photoType);

      // Step 2: 创建猫咪记录
      // ✅ 只传表单字段 + campus_id，其他由RPC自动处理
      const cat = await createCat({
        name: input.name,
        breed: input.breed,
        gender: input.gender,
        is_neutered: input.is_neutered,
        location_name: input.location_name,
        description: input.description,
        campus_id: input.campus_id, // 必须，RPC会用它推导university_id
      });

      // Step 3: 关联照片到猫咪
      const { error: rpcError } = await supabase.rpc("add_cat_image", {
        p_cat_id: cat.id,
        p_url: publicUrl,
        p_thumbnail_url: publicUrl,
        p_width: input.photoWidth,
        p_height: input.photoHeight,
      });

      if (rpcError) {
        // 照片关联失败，但猫已创建 - 记录错误但返回猫
        console.error("Failed to associate image:", rpcError);
      }

      return cat;
    },
    onSuccess: async (cat) => {
      // 刷新猫咪列表
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
      return cat;
    },
  });
};

export { useCreateCat };
export type { CreateCatInput };
```

**类型设计说明**:

为什么要这样设计？

```typescript
// ❌ 坏品味：手动重复定义表单字段
// 如果以后表单加了新字段，这里也要改，容易遗漏
type CreateCatInput = {
  name: string;
  breed: string; // 和schema重复定义
  gender: string; // 和schema重复定义
  // ... 每个字段都要手动对齐
};

// ✅ 好品味：从Zod schema推断，然后扩展
// schema变了，这里自动跟着变，不遗漏
type CreateCatInput = CreateCatForm & {
  // ← 从schema推断
  photoUri: string; // ← 只添加schema之外的字段
  // ...
};
```

这叫**单一事实来源**（Single Source of Truth）—— 类型的定义只存在于一个地方（Zod schema），其他地方都从这里派生。

**验证步骤**:

```bash
# 验证类型检查
bun tsc --noEmit

# 验证hook可以导入
bun -e "import { useCreateCat } from './hooks/cat/use-create-cat'; console.log('Hook imported successfully')"
```

**Commit**: YES

- Message: `feat(hooks): add useCreateCat hook with photo upload`
- Files: `hooks/cat/use-create-cat.ts`
- Pre-commit: `bun tsc --noEmit`

---

### Task 3: 创建Modal组件

**What to do**:
创建 `components/cat/add-cat-modal.tsx`，包含完整表单：

1. 名字输入框（必填）
2. 品种选择下拉（必填，12种选项）
3. 性别选择（必填，三选一）
4. 是否绝育开关（必填）
5. 位置输入框（必填）
6. 描述输入框（必填，多行）
7. 照片选择区域（必填，限定一张）
8. 提交按钮

**Must NOT do**:

- 不要使用自定义的Modal样式（严格遵循现有主题）
- 不要创建新的表单验证模式（使用Task 1的schema）
- 不要把任何字段设为可选（全部7项必填）
- 不要添加多张照片（限定一张）
- **禁止硬编码颜色** - 所有颜色必须从 `constants/theme.ts` 引入，如 `{ backgroundColor: theme.inputBackground }`
- **必须使用单一state对象** - 禁止分散的 `useState` 调用：

  ```typescript
  // ✅ 正确
  const [state, setState] = useState({
    name: "",
    breed: null,
    gender: null,
    isNeutered: false,
    locationName: "",
    description: "",
    selectedImage: null,
  });

  setState((prev) => ({ ...prev, name: "咪咪" }));

  // ❌ 错误
  const [name, setName] = useState("");
  const [breed, setBreed] = useState(null);
  ```

**Recommended Agent Profile**:

- **Category**: `visual-engineering` - 需要精确的UI实现
- **Skills**: `building-native-ui`, `frontend-ui-ux` - 了解项目UI模式

**Parallelization**:

- **Can Run In Parallel**: NO
- **Blocked By**: Task 2 (需要useCreateCat hook)
- **Blocks**: Task 5 (最后一个任务)

**References**:

**Pattern References** (必须遵循的UI模式):

- `components/cat/add-tag-modal.tsx:27-230` - Modal结构、样式、动画
- `components/cat/cat-image-upload-modal.tsx:36-302` - 照片选择UI
- `constants/theme.ts:ADD_TAG_MODAL_THEME` - 主题颜色

**API/Type References**:

- `lib/validations.ts:createCatSchema` - 表单验证
- `hooks/cat/use-create-cat.ts:useCreateCat` - 提交hook

**Acceptance Criteria**:

**UI Requirements**:

```typescript
// 必须遵循的结构
<Modal animationType="slide" transparent={true} statusBarTranslucent={true}>
  <Pressable style={styles.overlay} onPress={handleClose}>
    <KeyboardAvoidingView behavior="padding">
      <Pressable style={styles.content} onPress={stopPropagation}>
        {/* 拖拽指示条 */}
        <View style={styles.dragHandle} />

        {/* 标题 */}
        <View style={styles.header}>
          <Text style={styles.title}>新增猫咪</Text>
        </View>

        {/* 表单字段 */}
        {/* ... */}

        {/* 底部按钮 */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={onClose}>取消</TouchableOpacity>
          <TouchableOpacity onPress={handleSubmit}>确定</TouchableOpacity>
        </View>
      </Pressable>
    </KeyboardAvoidingView>
  </Pressable>
</Modal>
```

**表单字段要求**:

1. **名字**: TextInput, placeholder="猫咪叫什么名字", required
2. **品种**: Dropdown选择器, 12个选项:
   - dragonLi (狸花猫)
   - gingerTabby (橘猫)
   - tuxedoCat (奶牛猫)
   - calicoCat (三花猫)
   - tortoiseshellCat (玳瑁猫)
   - pureWhite (纯白)
   - pureBlack (纯黑)
   - shandongLion (山东狮子猫)
   - auspiciousBlack (玄猫)
   - jianzhouQuadEar (简州四耳猫)
   - yellowTabby (黄狸猫)
   - mixedBreed (混血/其他)
3. **性别**: 三个按钮/单选 (公/母/未知), required
4. **是否绝育**: Switch或两个按钮 (是/否), required, default可设false
5. **位置**: TextInput, placeholder="在哪里发现/看到这只猫?", required
6. **描述**: TextInput multiline, placeholder="描述一下这只猫...", required, max 500字
7. **照片**: 参考 `cat-image-upload-modal.tsx` 的实现, required

**验证要求**:

- 实时验证 (mode: "onChange")
- **提交按钮禁用条件**: 所有7个字段（名字、品种、性别、是否绝育、位置、描述、照片）未全部填写完成时，提交按钮必须禁用
- 提交时显示loading状态
- 成功后关闭Modal并显示成功消息
- **照片验证**: 必须选择一张照片，未选择时显示验证错误并禁用提交

**代码风格要求（必须遵守）**:

- **State管理**: 使用单一state对象，禁止分散useState

  ```typescript
  // ✅ 好品味：类型从Zod schema和database类型推断，禁止重复定义
  import { CreateCatForm } from "@/lib/validations";
  import { Enums } from "@/types/database.types";

  type CatBreed = Enums<"cat_breed">;
  type CatGender = Enums<"cat_gender">;

  type SelectedImage = {
    uri: string;
    type: string;
    size: number;
    width?: number;
    height?: number;
  } | null;

  const [state, setState] = useState({
    name: "",
    breed: null as CatBreed | null,
    gender: null as CatGender | null,
    isNeutered: false,
    locationName: "",
    description: "",
    selectedImage: null as SelectedImage,
  });

  // 更新示例 - 始终使用函数式更新
  const handleNameChange = (name: string) => {
    setState((prev) => ({ ...prev, name }));
  };

  const handleBreedChange = (breed: CatBreed) => {
    setState((prev) => ({ ...prev, breed }));
  };
  ```

- **颜色管理**: 所有颜色从theme引入，禁止硬编码

  ```typescript
  // ✅ 正确
  import { ADD_CAT_MODAL_THEME } from "@/constants/theme";
  const theme = colorScheme === "dark" ? ADD_CAT_MODAL_THEME.dark : ADD_CAT_MODAL_THEME.light;
  <View style={{ backgroundColor: theme.inputBackground }} />

  // ❌ 错误
  <View style={{ backgroundColor: "#FFF8F3" }} />
  ```

**验证步骤**:

```bash
# 验证类型检查
bun tsc --noEmit

# 启动应用并手动验证
bun start

# 使用Playwright自动化验证
# 1. 导航到首页
# 2. 检查"添加猫咪"按钮
# 3. 截图 .sisyphus/evidence/task-3-modal.png
```

**Commit**: YES

- Message: `feat(components): add AddCatModal with complete form and photo upload`
- Files: `components/cat/add-cat-modal.tsx`
- Pre-commit: `bun tsc --noEmit`

---

### Task 4: 创建Theme配置

**What to do**:
在 `constants/theme.ts` 添加 `ADD_CAT_MODAL_THEME`，包含Modal所需的所有颜色：

- background, overlay
- title, subtitle
- inputBackground, inputText, inputPlaceholder, inputBorderError
- confirmButton, confirmText, cancelButton, cancelText
- buttonDisabled
- badgeBackground

**Must NOT do**:

- 不要直接使用硬编码颜色值
- 不要复用不相关的theme（如LOGIN_THEME）
- 不要遗漏任何Modal中需要的颜色

**References**:

- `constants/theme.ts:ADD_TAG_MODAL_THEME` - 参考现有Modal theme结构
- `components/cat/add-tag-modal.tsx:43-46` - 看theme如何被使用

**Acceptance Criteria**:

```typescript
const ADD_CAT_MODAL_THEME = {
  light: {
    background: "#FFF8F3",
    overlay: "rgba(0, 0, 0, 0.5)",
    title: "#2D3436",
    subtitle: "#636E72",
    inputBackground: "#FFFFFF",
    inputText: "#2D3436",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    confirmButton: "#FF6B6B",
    confirmText: "#FFFFFF",
    cancelButton: "#F5F5F5",
    cancelText: "#636E72",
    buttonDisabled: "#FFB6B6",
    badgeBackground: "rgba(0, 0, 0, 0.6)",
  },
  dark: {
    // ... 对应的暗色主题
  },
} as const;
```

**验证步骤**:

```bash
# 验证类型检查
bun tsc --noEmit

# 验证theme被正确导出
bun -e "import { ADD_CAT_MODAL_THEME } from './constants/theme'; console.log('Theme imported:', Object.keys(ADD_CAT_MODAL_THEME.light))"
```

**Commit**: YES

- Message: `feat(theme): add ADD_CAT_MODAL_THEME for create cat modal`
- Files: `constants/theme.ts`
- Pre-commit: `bun tsc --noEmit`

**Recommended Agent Profile**:

- **Category**: `quick` - 简单的配置任务
- **Skills**: `building-native-ui` - 了解项目主题系统

**Parallelization**:

- **Can Run In Parallel**: YES (与Task 3并行)
- **Parallel Group**: Wave 3
- **Blocked By**: None (theme是独立的)
- **Blocks**: Task 5 (首页集成需要theme)

---

### Task 5: 集成到首页

**What to do**:

1. 在首页添加"添加猫咪"入口按钮
2. 集成AddCatModal组件
3. 确保Modal可以正确打开/关闭

**Must NOT do**:

- 不要修改首页的核心列表逻辑
- 不要把按钮放在不显眼的位置
- 不要添加复杂的动画或过渡

**Recommended Agent Profile**:

- **Category**: `quick` - 简单的集成任务
- **Skills**: `building-native-ui` - 了解项目结构

**Parallelization**:

- **Can Run In Parallel**: NO
- **Blocked By**: Task 3 (需要Modal组件) 和 Task 4 (需要Theme配置)
- **Blocks**: None (最后一个任务)

**References**:

**Pattern References**:

- `app/(tabs)/home/index.tsx` - 首页结构
- `app/(tabs)/home/_layout.tsx` - 可能需要修改Stack导航
- `components/cat/cat-image-upload-modal.tsx` - 如何集成Modal（看它是怎么被调用的）

**Acceptance Criteria**:

**集成要求**:

1. 在首页右上角或悬浮按钮添加"+"或"添加猫咪"按钮
2. 点击打开AddCatModal
3. Modal关闭后刷新列表（或跳转到新猫的详情页）

**代码结构**:

```typescript
// app/(tabs)/home/index.tsx
import { useState } from "react";
import { useColorScheme } from "react-native";
import { AddCatModal } from "@/components/cat/add-cat-modal";
import { ADD_CAT_MODAL_THEME } from "@/constants/theme";

const HomePage = () => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState<HomePageState>({
    searchInput: "",
    isModalVisible: false
  });

  // ✅ 好品味：从theme引入颜色，禁止硬编码
  const theme = colorScheme === "dark"
    ? ADD_CAT_MODAL_THEME.dark
    : ADD_CAT_MODAL_THEME.light;

  return (
    <View>
      {/* 现有的猫咪列表 */}

      {/* 添加猫咪按钮 */}
      <TouchableOpacity onPress={() => setState((prev) => ({ ...prev, isModalVisible: true }))}>
        <Ionicons name="add-circle" size={56} color={theme.confirmButton} />
      </TouchableOpacity>

      {/* Modal */}
      <AddCatModal
        visible={isModalVisible}
        onClose={() => setState((prev) => ({ ...prev, isModalVisible: false }))}
        onSuccess={(cat) => {
          setState((prev) => ({ ...prev, isModalVisible: false }));
          // 可以跳转到猫详情页
          router.push(`/cat/${cat.id}`);
        }}
      />
    </View>
  );
};
```

**验证步骤**:

```bash
# 启动应用
bun start

# 使用Playwright自动化验证
# 1. 导航到首页
# 2. 检查"添加猫咪"按钮存在
# 3. 点击按钮，Modal是否打开
# 4. 截图 .sisyphus/evidence/task-4-integration.png

# 完整流程测试
# 1. 填写表单
# 2. 选择照片
# 3. 提交
# 4. 验证成功后跳转/刷新
# 5. 截图 .sisyphus/evidence/task-4-full-flow.png
```

**Commit**: YES (Final)

- Message: `feat(home): integrate AddCatModal with floating action button`
- Files: `app/(tabs)/home/index.tsx` (and possibly \_layout.tsx)
- Pre-commit: `bun tsc --noEmit`

---

## Commit Strategy

| After Task | Message                                                                 | Files                                | Verification     |
| ---------- | ----------------------------------------------------------------------- | ------------------------------------ | ---------------- |
| Task 1     | `feat(validation): add create cat schema and service function`          | lib/validations.ts, services/cats.ts | bun tsc --noEmit |
| Task 2     | `feat(hooks): add useCreateCat hook with photo upload`                  | hooks/cat/use-create-cat.ts          | bun tsc --noEmit |
| Task 3     | `feat(components): add AddCatModal with complete form and photo upload` | components/cat/add-cat-modal.tsx     | bun tsc --noEmit |
| Task 4     | `feat(theme): add ADD_CAT_MODAL_THEME for create cat modal`             | constants/theme.ts                   | bun tsc --noEmit |
| Task 5     | `feat(home): integrate AddCatModal with floating action button`         | app/(tabs)/home/index.tsx            | Manual test      |

---

## Success Criteria

### Verification Commands

```bash
# 类型检查
bun tsc --noEmit
# Expected: No errors

# 启动开发服务器
bun start
# Expected: App starts without errors
```

### Final Checklist

- [x] 所有TypeScript类型检查通过
- [x] 首页有可见的"添加猫咪"入口
- [x] Modal包含所有必需字段（名字、品种、性别、是否绝育、位置、描述、照片）
- [x] 品种选择有12个选项且都能正常选择
- [x] 表单验证实时生效
- [x] 照片上传流程完整
- [x] 成功创建后跳转到猫咪详情或刷新列表
- [x] 所有错误情况有适当的提示
- [x] 代码遵循现有项目风格（Zod + RHF + React Query）
- [x] **代码风格检查**: 无硬编码颜色，使用单一state对象管理表单

---

## Guardrails Summary (From Analysis)

### 防止Scope Creep

1. **严格一张图片**: 不要添加多图上传
2. **必须包含品种选择**: 12种选项全部实现
3. **所有字段必填**: 名字、品种、性别、是否绝育、位置、描述、照片
4. **没有审核功能**: 立即可见

### 技术边界

1. 使用现有的 `add_cat_image` RPC，不创建新的Edge Function
2. 复用现有的上传工具函数，不重新实现
3. 遵循现有的Modal UI模式，不创新样式

### 错误处理

1. 如果照片上传成功但创建猫咪失败：照片成为孤儿文件（可接受，后续清理）
2. 如果创建猫咪成功但关联照片失败：猫咪存在但无照片（显示错误但返回猫咪）
3. 网络错误：显示友好的错误提示，允许重试

### 数据流

```
用户填写表单 → 选择照片 → 点击提交
→ 显示loading → 上传照片到R2
→ 创建猫咪记录（RPC）
→ 关联照片到猫咪（RPC）
→ 刷新列表/跳转 → 显示成功消息
```

---

## 启动命令

运行 `/start-work` 后，Sisyphus将会：

1. 读取此计划
2. 按顺序执行5个任务
3. 每个任务完成后进行验证
4. 最终进行完整流程测试
5. 提交所有更改

**命令**:

```bash
/start-work
```
