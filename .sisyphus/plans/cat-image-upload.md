# 猫咪图片上传功能 - 完整工作计划

> **执行分工说明**
>
> - 🔴 **你自己执行**：数据库 SQL、RPC 函数、Edge Function（复制代码到 Supabase Dashboard）
> - 🟢 **我来执行**：前端代码库（lib、hooks、components、页面集成）

---

## TL;DR

**快速摘要**: 实现用户上传猫咪图片功能，使用已部署的 Supabase Edge Function 获取 Cloudflare R2 预签名 URL，前端完成上传后插入数据库。

**交付物**:

- 🔴 数据库 SQL（唯一约束）
- 🔴 RPC 函数 2 个（排序逻辑更新 + 新函数）
- 🔴 Edge Function 更新（文件大小限制）
- 🟢 lib/upload.ts（上传工具函数）
- 🟢 hooks/cat/use-upload-cat-image.ts（上传 Hook）
- 🟢 components/cat/cat-image-upload-modal.tsx（上传 Modal UI）
- 🟢 app/cat/[id].tsx 集成（添加照片按钮）

**预计工作量**: Medium（8 个任务，3-4 小时）
**执行顺序**: 你先完成 🔴 部分，然后我来执行 🟢 部分

---

## 🔴 第一部分：数据库和 RPC（你自己执行）

### 执行地点：Supabase Dashboard（浏览器）

---

### Task 1: 添加 (cat_id, sort_order) 唯一约束

**执行地点**: Supabase Dashboard → SQL Editor

**操作**: 在 SQL Editor 中粘贴执行以下代码：

```sql
-- 添加 (cat_id, sort_order) 唯一约束
-- 防止同一猫咪有多张图片拥有相同排序位置
ALTER TABLE cat_images
ADD CONSTRAINT unique_cat_sort_order
UNIQUE (cat_id, sort_order);
```

**验证**: 执行成功后，在 Table Editor 中查看 cat_images 表，应该能看到约束已添加。

---

### Task 2: 更新 get_cat_by_id RPC 函数排序逻辑

**执行地点**: Supabase Dashboard → Database → Functions → 找到 get_cat_by_id 编辑

**操作**: 编辑 `get_cat_by_id` 函数，找到图片聚合部分（约第 144-152 行），修改 ORDER BY：

```sql
-- 修改前的代码（第 144-152 行）:
--         (
--             SELECT COALESCE(jsonb_agg(img), '[]'::jsonb)
--             FROM (
--                 SELECT ci.id, ci.url, ci.thumbnail_url, ci.width, ci.height
--                 FROM cat_images ci
--                 WHERE ci.cat_id = cats.id
--                 ORDER BY ci.sort_order ASC  -- ← 这一行要改
--             ) img
--         ) as cover_images,

-- 修改后的代码：
        (
            SELECT COALESCE(jsonb_agg(img), '[]'::jsonb)
            FROM (
                SELECT ci.id, ci.url, ci.thumbnail_url, ci.width, ci.height
                FROM cat_images ci
                WHERE ci.cat_id = cats.id
                ORDER BY ci.sort_order ASC, ci.created_at DESC  -- ← 修改这里
            ) img
        ) as cover_images,
```

**说明**: 这样修改后，当 sort_order 相同时，新上传的图片（created_at 更大）会排在前面。

**验证**:

```sql
SELECT * FROM cat_images WHERE cat_id = 'your-cat-id' ORDER BY sort_order ASC, created_at DESC;
```

---

### Task 3: 创建 increment_cat_images_sort_order RPC 函数

**执行地点**: Supabase Dashboard → Database → Functions → New Function

**操作**: 创建新函数，粘贴以下完整代码：

```sql
CREATE OR REPLACE FUNCTION increment_cat_images_sort_order(
    p_cat_id UUID,
    p_exclude_url TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- 权限检查：用户必须登录
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    -- 权限检查：用户必须是猫咪创建者
    IF NOT EXISTS (
        SELECT 1 FROM cats
        WHERE id = p_cat_id AND created_by = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied';
    END IF;

    -- 将该猫咪的其他图片（排除刚上传的）sort_order + 1
    UPDATE cat_images
    SET sort_order = sort_order + 1
    WHERE cat_id = p_cat_id
      AND url != p_exclude_url;
END;
$$;
```

**验证**:

```sql
-- 测试：先查看当前 sort_order
SELECT id, url, sort_order FROM cat_images WHERE cat_id = 'test-cat-id' ORDER BY sort_order;

-- 调用函数（排除某个 URL）
SELECT increment_cat_images_sort_order('test-cat-id', 'https://example.com/excluded.jpg');

-- 验证：其他图片 sort_order +1，排除的图片不变
SELECT id, url, sort_order FROM cat_images WHERE cat_id = 'test-cat-id' ORDER BY sort_order;
```

---

### Task 4: 更新 Edge Function 添加文件大小限制

**执行地点**: Supabase Dashboard → Edge Functions → 找到你的 upload 函数编辑

**操作**: 在你的 Edge Function 代码中，找到解析 body 的部分，添加文件大小检查：

```typescript
// 在 Deno.serve 中，找到 const { fileType, folder = "cats" } = await req.json();
// 修改为：
const { fileType, folder = "cats", fileSize } = await req.json();

// 在参数校验之后，MIME 类型校验之前，添加：
// 文件大小限制（10MB = 10 * 1024 * 1024 bytes）
const MAX_FILE_SIZE = 10 * 1024 * 1024;
if (fileSize && fileSize > MAX_FILE_SIZE) {
  return new Response(
    JSON.stringify({
      error: "File too large",
      maxSize: "10MB",
      yourSize: `${Math.round(fileSize / 1024 / 1024)}MB`,
    }),
    { status: 400, headers: corsHeaders },
  );
}
```

**完整 Edge Function 代码参考**（供你对照修改）：

```typescript
import { S3Client, PutObjectCommand } from "https://esm.sh/@aws-sdk/client-s3";
import { getSignedUrl } from "https://esm.sh/@aws-sdk/s3-request-presigner";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_FOLDERS = ["cats", "avatars", "posts"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const R2_ENDPOINT = Deno.env.get("R2_ENDPOINT");
const R2_ACCESS_KEY_ID = Deno.env.get("R2_ACCESS_KEY_ID");
const R2_SECRET_ACCESS_KEY = Deno.env.get("R2_SECRET_ACCESS_KEY");
const R2_CUSTOM_DOMAIN = Deno.env.get("R2_CUSTOM_DOMAIN");

if (
  !R2_ENDPOINT ||
  !R2_ACCESS_KEY_ID ||
  !R2_SECRET_ACCESS_KEY ||
  !R2_CUSTOM_DOMAIN
) {
  throw new Error("Missing required R2 environment variables");
}

const s3 = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { fileType, folder = "cats", fileSize } = await req.json();

    if (!fileType) {
      return new Response(JSON.stringify({ error: "fileType is required" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    // 文件大小检查
    if (fileSize && fileSize > MAX_FILE_SIZE) {
      return new Response(
        JSON.stringify({
          error: "File too large",
          maxSize: "10MB",
          yourSize: `${Math.round(fileSize / 1024 / 1024)}MB`,
        }),
        { status: 400, headers: corsHeaders },
      );
    }

    if (!ALLOWED_TYPES.includes(fileType)) {
      return new Response(
        JSON.stringify({ error: `Invalid file type: ${fileType}` }),
        { status: 400, headers: corsHeaders },
      );
    }

    if (!ALLOWED_FOLDERS.includes(folder)) {
      return new Response(JSON.stringify({ error: "Invalid folder" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    const ext = fileType.split("/")[1].replace("jpeg", "jpg");
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const key = `${folder}/${fileName}`;

    const command = new PutObjectCommand({
      Bucket: "mewiki",
      Key: key,
      ContentType: fileType,
    });

    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 60 });
    const baseUrl = R2_CUSTOM_DOMAIN.replace(/\/$/, "");
    const publicUrl = `${baseUrl}/${key}`;

    return new Response(JSON.stringify({ signedUrl, publicUrl, key }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: corsHeaders,
    });
  }
});
```

**验证**: 使用 curl 测试文件大小限制

```bash
curl -X POST https://your-project.supabase.co/functions/v1/upload \
  -H "Authorization: Bearer ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"fileType": "image/jpeg", "folder": "cats", "fileSize": 15000000}'
# Expected: 400 "File too large"
```

---

## 🟢 第二部分：前端代码库（我来执行）

### 前置条件

你已完成 🔴 部分（数据库约束、RPC 函数、Edge Function 更新）

---

### Task 5: 创建 lib/upload.ts 上传工具函数

**我来创建**: `lib/upload.ts`

```typescript
const EDGE_FUNCTION_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL + "/functions/v1/upload";

type SignedUrlResponse = {
  signedUrl: string;
  publicUrl: string;
  key: string;
};

/**
 * 获取预签名 URL
 * @param fileType - MIME 类型 (image/jpeg, image/png, image/webp)
 * @param fileSize - 文件大小（字节）
 * @param folder - 上传目录 (默认 cats)
 */
export async function getSignedUploadUrl(
  fileType: string,
  fileSize: number,
  folder: string = "cats",
): Promise<SignedUrlResponse> {
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseKey) {
    throw new Error("Missing Supabase configuration");
  }

  const response = await fetch(EDGE_FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${supabaseKey}`,
    },
    body: JSON.stringify({ fileType, fileSize, folder }),
  });

  if (!response.ok) {
    const error = await response.json();

    // 中文错误消息映射
    if (error.error?.includes("File too large")) {
      throw new Error(`图片大小不能超过 10MB，当前 ${error.yourSize || ""}`);
    }
    if (error.error?.includes("Invalid file type")) {
      throw new Error("请选择 JPEG、PNG 或 WebP 格式的图片");
    }

    throw new Error(error.error || "获取上传地址失败");
  }

  return response.json();
}

/**
 * 上传文件到 R2
 * @param signedUrl - 预签名 URL
 * @param fileUri - 本地文件 URI
 * @param fileType - MIME 类型
 */
export async function uploadToR2(
  signedUrl: string,
  fileUri: string,
  fileType: string,
): Promise<void> {
  // React Native 需要读取文件为 blob
  const response = await fetch(fileUri);
  const blob = await response.blob();

  const uploadResponse = await fetch(signedUrl, {
    method: "PUT",
    body: blob,
    headers: {
      "Content-Type": fileType,
    },
  });

  if (!uploadResponse.ok) {
    throw new Error("上传文件到服务器失败");
  }
}
```

**参考**:

- Edge Function 返回格式
- `hooks/cat/use-add-cat-tag.ts` 错误处理模式

---

### Task 6: 创建 use-upload-cat-image.ts Hook

**我来创建**: `hooks/cat/use-upload-cat-image.ts`

```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { supabase } from "@/lib/supabase";
import { getSignedUploadUrl, uploadToR2 } from "@/lib/upload";

type UploadCatImageInput = {
  catId: string;
  fileUri: string;
  fileType: string;
  fileSize: number;
};

export function useUploadCatImage(catId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      catId,
      fileUri,
      fileType,
      fileSize,
    }: UploadCatImageInput) => {
      // 1. 获取图片尺寸
      const { width, height } = await new Promise<{
        width: number;
        height: number;
      }>((resolve, reject) => {
        Image.getSize(
          fileUri,
          (w, h) => resolve({ width: w, height: h }),
          (error) => reject(new Error("无法读取图片尺寸")),
        );
      });

      // 2. 获取签名 URL
      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        fileType,
        fileSize,
        "cats",
      );

      // 3. 上传到 R2
      await uploadToR2(signedUrl, fileUri, fileType);

      // 4. 插入新图片（sort_order = 0）
      const { error: insertError } = await supabase.from("cat_images").insert({
        cat_id: catId,
        url: publicUrl,
        thumbnail_url: publicUrl, // 你的决策：fallback 策略
        width,
        height,
        sort_order: 0, // 新图片放在最前面
      });

      if (insertError) {
        // 如果插入失败，尝试提供更友好的错误消息
        if (insertError.message?.includes("unique_cat_sort_order")) {
          throw new Error("上传冲突，请重试");
        }
        throw new Error("保存图片信息失败");
      }

      // 5. 将其他图片的 sort_order + 1
      const { error: shiftError } = await supabase.rpc(
        "increment_cat_images_sort_order",
        {
          p_cat_id: catId,
          p_exclude_url: publicUrl,
        },
      );

      if (shiftError) {
        // shift 失败不影响主要功能，只记录错误
        console.error("Failed to shift sort orders:", shiftError);
      }

      return { publicUrl, width, height };
    },
    onSuccess: () => {
      // 刷新猫咪数据，轮播会自动显示新图片
      queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
}
```

**参考**:

- `hooks/cat/use-add-cat-tag.ts` mutation 模式
- `hooks/cat/use-cat-like.ts` invalidateQueries 模式

---

### Task 7: 创建 CatImageUploadModal 组件

**我来创建**: `components/cat/cat-image-upload-modal.tsx`

```typescript
import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  useColorScheme,
  Image as RNImage,
  ActivityIndicator,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import * as ImagePicker from "expo-image-picker";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useMessage } from "@/components/ui/message";
import { ADD_TAG_MODAL_THEME } from "@/constants/theme";
import { useUploadCatImage } from "@/hooks/cat/use-upload-cat-image";

type CatImageUploadModalProps = {
  catId: string;
  visible: boolean;
  onClose: () => void;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const CatImageUploadModal = ({ visible, onClose, catId }: CatImageUploadModalProps) => {
  const message = useMessage();
  const [selectedImage, setSelectedImage] = useState<{
    uri: string;
    type: string;
    size: number;
  } | null>(null);

  const uploadMutation = useUploadCatImage(catId);
  const colorScheme = useColorScheme();
  const theme =
    colorScheme === "dark" ? ADD_TAG_MODAL_THEME.dark : ADD_TAG_MODAL_THEME.light;

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        // 检查文件类型
        if (!ALLOWED_TYPES.includes(asset.mimeType || "")) {
          message.error("请选择 JPEG、PNG 或 WebP 格式的图片");
          return;
        }

        // 检查文件大小（如果 available）
        if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
          message.error("图片大小不能超过 10MB");
          return;
        }

        setSelectedImage({
          uri: asset.uri,
          type: asset.mimeType || "image/jpeg",
          size: asset.fileSize || 0,
        });
      }
    } catch (error) {
      message.error("选择图片失败");
    }
  };

  const onConfirm = async () => {
    if (!selectedImage) return;

    await notificationAsync(NotificationFeedbackType.Success);

    uploadMutation.mutate(
      {
        catId,
        fileUri: selectedImage.uri,
        fileType: selectedImage.type,
        fileSize: selectedImage.size,
      },
      {
        onSuccess: () => {
          onClose();
          setSelectedImage(null);
          message.success("照片添加成功");
        },
        onError: (error: any) => {
          message.error(error.message || "上传失败，请重试");
        },
      }
    );
  };

  const handleClose = () => {
    if (!uploadMutation.isPending) {
      onClose();
      setSelectedImage(null);
    }
  };

  return (
    <Modal
      animationType="slide"
      hardwareAccelerated={true}
      statusBarTranslucent={true}
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={handleClose}
      >
        <KeyboardAvoidingView behavior={"padding"} style={styles.container}>
          <Pressable
            style={[styles.content, { backgroundColor: theme.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.title }]}>
                添加照片
              </Text>
            </View>

            {/* 图片选择区域 */}
            <TouchableOpacity
              disabled={uploadMutation.isPending}
              style={[
                styles.imagePicker,
                { backgroundColor: theme.inputBackground },
                !selectedImage && styles.imagePickerEmpty,
              ]}
              onPress={pickImage}
            >
              {selectedImage ? (
                <RNImage
                  source={{ uri: selectedImage.uri }}
                  style={styles.selectedImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.placeholderContainer}>
                  <Text style={[styles.placeholderIcon, { color: theme.inputPlaceholder }]}>
                    📷
                  </Text>
                  <Text style={[styles.placeholderText, { color: theme.inputPlaceholder }]}>
                    点击选择照片
                  </Text>
                  <Text style={[styles.placeholderSubtext, { color: theme.inputPlaceholder + "80" }]}>
                    支持 JPG、PNG、WebP，最大 10MB
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* 底部按钮 */}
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
                disabled={!selectedImage || uploadMutation.isPending}
                style={[
                  styles.btn,
                  styles.confirmBtn,
                  {
                    backgroundColor:
                      !selectedImage || uploadMutation.isPending
                        ? theme.buttonDisabled
                        : theme.confirmButton,
                  },
                ]}
                onPress={onConfirm}
              >
                {uploadMutation.isPending ? (
                  <ActivityIndicator color={theme.confirmText} />
                ) : (
                  <Text style={[styles.btnText, { color: theme.confirmText }]}>
                    上传
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: { width: "100%" },
  content: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 44 : 24,
  },
  header: { marginBottom: 20 },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  imagePicker: {
    height: 220,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  imagePickerEmpty: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#ccc",
  },
  selectedImage: {
    width: "100%",
    height: "100%",
  },
  placeholderContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 12,
  },
  footer: { flexDirection: "row", gap: 12, marginTop: 24 },
  btn: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  confirmBtn: {
    flex: 2,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export { CatImageUploadModal };
```

**参考**:

- `components/cat/add-tag-modal.tsx` - 完整复制此 UI 模式
- `components/cat/cat-image-carousel.tsx` - 图片展示尺寸参考

**依赖**:

```bash
npx expo install expo-image-picker
```

---

### Task 8: 集成到 app/cat/[id].tsx

**我来修改**: `app/cat/[id].tsx`

**修改内容**:

1. **Imports 添加**:

```typescript
import { CatImageUploadModal } from "@/components/cat/cat-image-upload-modal";
import { Ionicons } from "@expo/vector-icons";
```

2. **State 添加**:

```typescript
type CatDetailPageState = {
  replyingTo: CommentWithStats | null;
  openAddTagModal: boolean;
  tagEditMode: boolean;
  openUploadModal: boolean; // 新增
};

const [state, setState] = useState<CatDetailPageState>({
  replyingTo: null,
  openAddTagModal: false,
  tagEditMode: false,
  openUploadModal: false, // 新增
});
```

3. **在猫咪信息区添加"添加照片"按钮**（在 ExpandableTagList 之后，description 之前）：

```typescript
{/* 添加照片按钮 */}
<TouchableOpacity
  style={styles.addPhotoButton}
  onPress={() =>
    setState((prev) => ({ ...prev, openUploadModal: true }))
  }
>
  <Ionicons
    name="camera-outline"
    size={20}
    color={colors.primary || "#007AFF"}
  />
  <Text style={[styles.addPhotoText, { color: colors.primary || "#007AFF" }]}>
    添加照片
  </Text>
</TouchableOpacity>
```

4. **在 JSX 底部添加 Modal**（在 AddTagModal 旁边）：

```typescript
<CatImageUploadModal
  catId={id}
  visible={state.openUploadModal}
  onClose={() =>
    setState((prev) => ({ ...prev, openUploadModal: false }))
  }
/>
```

5. **样式添加**:

```typescript
// 在 StyleSheet.create 中添加
addPhotoButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "#E5E5E5",
  borderStyle: "dashed",
  marginTop: 16,
  gap: 8,
},
addPhotoText: {
  fontSize: 14,
  fontWeight: "600",
},
```

**参考**:

- `app/cat/[id].tsx:225-241` - 现有"添加标签"按钮模式
- `app/cat/[id].tsx:293-299` - AddTagModal 集成位置

---

## 执行顺序

### 阶段 1：你执行 🔴（约 30 分钟）

1. 在 Supabase Dashboard SQL Editor 执行 Task 1 的 SQL
2. 在 Database → Functions 更新 Task 2 的 get_cat_by_id
3. 在 Database → Functions 创建 Task 3 的新函数
4. 在 Edge Functions 更新 Task 4 的文件大小限制

**验证**: 所有数据库操作和 Edge Function 测试通过

### 阶段 2：我执行 🟢（约 2-3 小时）

运行命令：

```bash
/start-work cat-image-upload
```

我来完成：

- Task 5: lib/upload.ts
- Task 6: hooks/cat/use-upload-cat-image.ts
- Task 7: components/cat/cat-image-upload-modal.tsx
- Task 8: app/cat/[id].tsx 集成

---

## 验证清单

### 🔴 你验证（执行 Dashboard 修改后）

- [ ] SQL 约束添加成功（在 Table Editor 中可见）
- [ ] RPC 函数更新成功（测试排序逻辑）
- [ ] 新 RPC 函数创建成功（测试 shift 功能）
- [ ] Edge Function 更新成功（测试 10MB 限制）

### 🟢 我验证（完成前端代码后）

- [ ] TypeScript 编译通过
- [ ] 完整上传流程测试通过
- [ ] 错误场景处理正确

---

准备好了吗？先执行 🔴 部分，完成后告诉我，我立即开始执行 🟢 部分！
