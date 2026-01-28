# 标签删除功能架构设计文档（简化版）

## 需求确认

基于讨论确定的需求：
- **权限控制**: 能进入猫咪详情页的用户都是已登录用户，无需前端再做登录权限判断
- **系统标签保护**: 前端硬编码的"+ 添加标签"按钮（id="添加标签"）不可删除，不显示删除按钮，不响应长按
- **删除确认**: 点击叉叉直接删除（iPhone原生风格）
- **退出编辑模式**: 点击空白区域退出

---

## 1. 整体架构概览

```mermaid
flowchart TB
    subgraph UI["UI层"]
        CatDetail["app/cat/[id].tsx<br/>猫咪详情页"]
        TagList["ExpandableTagList<br/>标签列表容器"]
        TagItem["TagItem<br/>单个标签组件"]
    end

    subgraph Hooks["Hooks层"]
        UseDeleteTag["useDeleteCatTag<br/>删除标签Mutation"]
        UseAddTag["useAddCatTag<br/>添加标签Mutation"]
    end

    subgraph Services["Services层"]
        DeleteService["deleteCatTag<br/>删除服务函数"]
        AddService["addCatTag<br/>添加标签服务函数"]
    end

    subgraph Database["数据库层"]
        RPC["remove_cat_tag RPC<br/>删除标签存储过程"]
        CatTags["cat_tags表"]
    end

    CatDetail --> TagList
    TagList --> TagItem
    CatDetail --> UseDeleteTag
    TagItem --> UseDeleteTag
    UseDeleteTag --> DeleteService
    DeleteService --> RPC
    RPC --> CatTags
```

---

## 2. 交互状态管理设计

### 2.1 状态流转图

```mermaid
stateDiagram-v2
    [*] --> NormalMode: 初始状态
    NormalMode --> EditMode: 长按标签
    EditMode --> NormalMode: 点击空白区域
    EditMode --> Deleting: 点击叉叉按钮
    Deleting --> NormalMode: 删除成功
    Deleting --> Error: 删除失败
    Error --> EditMode: 错误提示后
```

### 2.2 状态定义

状态由父组件 [`CatDetailPage`](app/cat/[id].tsx) 统一管理：

```typescript
// app/cat/[id].tsx 状态扩展
type CatDetailPageState = {
  replyingTo: CommentWithStats | null;
  openAddTagModal: boolean;
  // 新增：标签编辑模式状态
  tagEditMode: boolean;
};

// 初始状态
const [state, setState] = useState<CatDetailPageState>({
  replyingTo: null,
  openAddTagModal: false,
  tagEditMode: false,  // 新增
});

// 判断是否为添加标签按钮（系统按钮，不可删除）
const isAddTagButton = (tagId: string) => tagId === "添加标签";
```

### 2.3 状态操作方法

```typescript
// 进入编辑模式（长按触发）
const enterTagEditMode = () => {
  setState(prev => ({ ...prev, tagEditMode: true }));
};

// 退出编辑模式（点击空白触发）
const exitTagEditMode = () => {
  setState(prev => ({ ...prev, tagEditMode: false }));
};
```

---

## 3. Service层设计

### 3.1 删除服务函数

文件: [`services/cats.ts`](services/cats.ts)

```typescript
/**
 * 删除猫咪标签
 * @param catId - 猫咪ID
 * @param tagId - 标签ID
 * @returns 删除成功返回true
 * @throws Error 删除失败时抛出错误
 */
const deleteCatTag = async (catId: string, tagId: string): Promise<boolean> => {
  const { data, error } = await supabase.rpc("remove_cat_tag", {
    p_cat_id: catId,
    p_tag_id: tagId,
  });

  if (error) {
    if (error.message.includes("TAG_NOT_FOUND")) {
      throw new Error("标签不存在或已被删除");
    }
    throw error;
  }

  return true;
};
```

### 3.2 RPC函数设计（PostgreSQL）

**优化版本**：性能更优，避免竞态条件，代码更简洁。

```sql
CREATE OR REPLACE FUNCTION remove_cat_tag(
  p_cat_id UUID,
  p_tag_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  DELETE FROM cat_tags
  WHERE cat_id = p_cat_id AND tag_id = p_tag_id;
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  
  IF v_deleted_count = 0 THEN
    RAISE EXCEPTION 'TAG_NOT_FOUND: 标签不存在或已被删除';
  END IF;
  
  RETURN TRUE;
END;
$$;
```

### 3.3 错误码定义

| 错误码 | 说明 | 用户提示 |
|--------|------|----------|
| `TAG_NOT_FOUND` | 标签关联不存在 | "标签不存在或已被删除" |

---

## 4. Hook层设计

### 4.1 删除标签Mutation Hook

文件: [`hooks/cat/use-delete-cat-tag.ts`](hooks/cat/use-delete-cat-tag.ts)（新建）

```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCatTag } from "@/services/cats";
import { CatWithStats } from "@/types/cat";

type DeleteTagVariables = {
  tagId: string;
};

/**
 * 删除猫咪标签的Mutation Hook
 * @param catId - 猫咪ID
 * @returns Mutation对象
 */
const useDeleteCatTag = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation<boolean, Error, DeleteTagVariables>({
    mutationFn: ({ tagId }) => deleteCatTag(catId, tagId),
    
    // 乐观更新
    onMutate: async ({ tagId }) => {
      // 取消正在进行的重新获取
      await queryClient.cancelQueries({ queryKey: ["cat", catId] });
      
      // 保存之前的缓存值用于回滚
      const previousCat = queryClient.getQueryData<CatWithStats>(["cat", catId]);
      
      // 乐观更新：从缓存中移除标签
      queryClient.setQueryData<CatWithStats>(["cat", catId], (old) => {
        if (!old) return old;
        
        const currentTags = Array.isArray(old.tags) ? old.tags : [];
        
        return {
          ...old,
          tags: currentTags.filter((tag) => tag.id !== tagId),
        };
      });
      
      // 返回上下文用于onError回滚
      return { previousCat };
    },
    
    // 错误时回滚
    onError: (err, variables, context) => {
      if (context?.previousCat) {
        queryClient.setQueryData(["cat", catId], context.previousCat);
      }
    },
    
    // 完成后重新获取确保数据一致
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cat", catId] });
    },
  });
};

export { useDeleteCatTag };
export type { DeleteTagVariables };
```

### 4.2 Hook导出更新

文件: [`hooks/cat/index.ts`](hooks/cat/index.ts)

```typescript
// 添加导出
export * from "./use-delete-cat-tag";
```

---

## 5. UI层组件架构

### 5.1 TagItem组件改造

文件: [`components/cat/tag-item.tsx`](components/cat/tag-item.tsx)

#### 颜色使用规范

根据项目主题系统规范，颜色值统一从 [`constants/theme.ts`](constants/theme.ts) 获取：

- **透明度**: 从 [`TAG_ITEM_THEME`](constants/theme.ts:234) 获取 `opacity` 值
- **删除按钮颜色**: 从 `TAG_ITEM_THEME` 获取 `deleteIcon` 值
- **主题切换**: 使用 `useColorScheme()` 获取当前主题，通过 `const theme = colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light` 获取当前主题配置

#### Props类型定义

```typescript
import { View, StyleSheet, Text, useColorScheme, Animated, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TAG_ITEM_THEME } from "@/constants/theme";
import { Tag } from "@/types/tag";

// 添加标签按钮的ID常量
const ADD_TAG_BUTTON_ID = "添加标签";

type TagItemProps = {
  tag: Tag;
  /** 是否处于编辑模式 */
  isEditing?: boolean;
  /** 删除按钮点击回调 */
  onDelete?: (tagId: string) => void;
  /** 长按回调（进入编辑模式） */
  onLongPress?: () => void;
  /** 标签点击回调（编辑模式下点击空白区域用） */
  onPress?: () => void;
};
```

#### 组件实现要点

```typescript
const TagItem = ({
  tag,
  isEditing = false,
  onDelete,
  onLongPress,
  onPress
}: TagItemProps) => {
  const colorScheme = useColorScheme();
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  
  // 获取当前主题配置
  const theme = colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light;
  
  // 判断是否为添加标签按钮（系统按钮）
  const isAddTagButton = tag.id === ADD_TAG_BUTTON_ID;

  // 编辑模式下的颤动动画（添加标签按钮不参与）
  useEffect(() => {
    if (isEditing && !isAddTagButton) {
      // 启动颤动动画
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnimation, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: -1,
            duration: 100,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // 停止动画并复位
      shakeAnimation.setValue(0);
    }
  }, [isEditing, isAddTagButton]);

  // 颤动插值
  const shake = shakeAnimation.interpolate({
    inputRange: [-1, 1],
    outputRange: [-2, 2], // 左右晃动2像素
  });

  const handlePress = () => {
    if (isEditing) {
      onPress?.();
    }
  };

  const handleLongPress = () => {
    // 添加标签按钮不响应长按
    if (!isEditing && !isAddTagButton) {
      onLongPress?.();
    }
  };

  const handleDelete = () => {
    onDelete?.(tag.id);
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ rotate: shake.interpolate({
          inputRange: [-2, 2],
          outputRange: ['-2deg', '2deg']
        }) }] }
      ]}
    >
      <Pressable
        onPress={handlePress}
        onLongPress={handleLongPress}
        delayLongPress={500} // 长按触发时间500ms
        style={styles.pressable}
      >
        <View style={[styles.tag, { backgroundColor: tag.color + theme.opacity }]}>
          <Text style={[styles.tagText, { color: tag.color }]}>{tag.name}</Text>
        </View>
        
        {/* 删除按钮 - 编辑模式且非添加标签按钮时显示 */}
        {isEditing && !isAddTagButton && (
          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <View style={[
              styles.deleteIconContainer,
              {
                backgroundColor: theme.deleteIconBackground,
                shadowColor: theme.deleteIconShadow
              }
            ]}>
              <Ionicons name="close-circle" size={18} color={theme.deleteIcon} />
            </View>
          </Pressable>
        )}
      </Pressable>
    </Animated.View>
  );
};
```

#### 样式定义

```typescript
const styles = StyleSheet.create({
  container: {
    position: "relative",
    marginRight: 8,
    marginBottom: 8,
  },
  pressable: {
    position: "relative",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  deleteButton: {
    position: "absolute",
    top: -8,
    right: -8,
    zIndex: 10,
  },
  deleteIconContainer: {
    borderRadius: 9,
    // 阴影效果
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
});
```

### 5.2 ExpandableTagList组件改造

文件: [`components/cat/expandable-tag-list.tsx`](components/cat/expandable-tag-list.tsx)

#### Props类型更新

```typescript
type ExpandableTagListProps = {
  children: ReactNode;
  maxRows?: number;
  /** 是否处于编辑模式 */
  isEditing?: boolean;
  /** 点击容器回调（用于退出编辑模式） */
  onContainerPress?: () => void;
};
```

#### 实现要点

```typescript
const ExpandableTagList = ({
  children,
  maxRows = 2,
  isEditing = false,
  onContainerPress,
}: ExpandableTagListProps) => {
  // ... 原有状态逻辑

  return (
    <Pressable 
      style={styles.container}
      onPress={onContainerPress}
      pointerEvents={isEditing ? "auto" : "box-none"}
    >
      {/* 原有内容 */}
      <Animated.View style={{ height: animatedHeight, overflow: "hidden" }}>
        <View style={styles.tagsRow} onLayout={onContentLayout}>
          {children}
        </View>
      </Animated.View>
      
      {/* ... 展开/收起按钮 */}
    </Pressable>
  );
};
```

### 5.3 猫咪详情页集成

文件: [`app/cat/[id].tsx`](app/cat/[id].tsx)

#### 状态与回调定义

```typescript
const CatDetailPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const message = useMessage();
  
  // 扩展现有状态
  const [state, setState] = useState<CatDetailPageState>({
    replyingTo: null,
    openAddTagModal: false,
    tagEditMode: false, // 新增
  });
  
  // 获取Mutation
  const deleteTagMutation = useDeleteCatTag(id);
  
  // 进入编辑模式
  const handleTagLongPress = () => {
    setState(prev => ({ ...prev, tagEditMode: true }));
  };
  
  // 退出编辑模式
  const handleExitEditMode = () => {
    if (state.tagEditMode) {
      setState(prev => ({ ...prev, tagEditMode: false }));
    }
  };
  
  // 删除标签处理
  const handleDeleteTag = async (tagId: string) => {
    try {
      await deleteTagMutation.mutateAsync({ tagId });
      message.success("标签已删除");
    } catch (error: any) {
      message.error(error.message || "删除失败，请重试");
    }
  };

  // ... 渲染部分
};
```

#### 渲染标签列表

```typescript
// 在ScrollView中
<Pressable onPress={handleExitEditMode} style={{ flex: 1 }}>
  {/* 其他内容 */}
  
  {/* 标签区域 */}
  <ExpandableTagList 
    isEditing={state.tagEditMode}
    onContainerPress={handleExitEditMode}
  >
    {(cat.tags as unknown as Tag[])?.map((tag) => (
      <TagItem
        key={tag.id}
        tag={tag}
        isEditing={state.tagEditMode}
        onLongPress={handleTagLongPress}
        onDelete={handleDeleteTag}
      />
    ))}
    
    {/* 添加标签按钮（不参与编辑模式） */}
    <TagItem
      tag={{
        name: "+ 添加标签",
        id: "添加标签",
        color: TAG_ITEM_THEME.light.addTagButton,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }}
      isEditing={false} // 添加标签按钮永远不进入编辑模式
    />
  </ExpandableTagList>
  
  {/* 其他内容 */}
</Pressable>
```

---

## 6. 主题系统扩展建议

### 6.1 TAG_ITEM_THEME 扩展

建议在 [`constants/theme.ts`](constants/theme.ts) 的 `TAG_ITEM_THEME` 中添加删除按钮相关颜色配置：

```typescript
const TAG_ITEM_THEME = {
  light: {
    opacity: "30",
    deleteIcon: "#FF6B6B",
    deleteIconBackground: "#fff",
    deleteIconShadow: "rgba(0, 0, 0, 0.2)",
    addTagButton: "#666666",
  },
  dark: {
    opacity: "80",
    deleteIcon: "#FF6B6B",
    deleteIconBackground: "#1A1A2E",
    deleteIconShadow: "rgba(0, 0, 0, 0.5)",
    addTagButton: "#999999",
  },
} as const;
```

### 6.2 使用示例

```typescript
import { useColorScheme } from "react-native";
import { TAG_ITEM_THEME } from "@/constants/theme";

const TagItem = ({ tag, isEditing }: TagItemProps) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light;
  
  return (
    <View style={{
      backgroundColor: tag.color + theme.opacity
    }}>
      <Ionicons
        name="close-circle"
        size={18}
        color={theme.deleteIcon}
      />
    </View>
  );
};
```

---

## 7. 动画和手势方案

### 7.1 颤动动画实现

使用React Native的 [`Animated`](https://reactnative.dev/docs/animated) API实现iPhone风格的图标颤动效果：

```typescript
// 动画配置
const SHAKE_CONFIG = {
  duration: 100,      // 单次晃动时长
  range: 2,           // 晃动幅度（像素）
  rotationRange: 2,   // 旋转幅度（度）
};

// 创建颤动动画
const createShakeAnimation = (animatedValue: Animated.Value) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: SHAKE_CONFIG.duration,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -1,
        duration: SHAKE_CONFIG.duration,
        useNativeDriver: true,
      }),
    ])
  );
};
```

### 7.2 长按手势检测

使用 [`Pressable`](https://reactnative.dev/docs/pressable) 组件的 `onLongPress` 和 `delayLongPress` 属性：

```typescript
<Pressable
  onLongPress={onLongPress}
  delayLongPress={500} // 500ms触发长按
  // ...
/>
```

**注意**: 添加标签按钮（id="添加标签"）不响应长按。

### 7.3 点击空白区域退出

通过在最外层包裹 [`Pressable`](https://reactnative.dev/docs/pressable) 实现：

```typescript
<Pressable onPress={handleExitEditMode}>
  {/* 所有内容 */}
</Pressable>
```

注意：需要处理好事件冒泡，确保点击标签时不触发退出。

---

## 8. 权限设计（简化版）

### 8.1 权限说明

能进入猫咪详情页（`app/cat/[id].tsx`）的用户都是已经登录成功的用户，所以：

- **所有用户都可以**：查看标签、添加标签、删除标签、进入编辑模式
- **无需前端权限判断**：不需要使用 `useUser` Hook
- **编辑模式入口**：所有用户都可以通过长按进入编辑模式

### 8.2 添加标签按钮特殊处理

添加标签按钮（id="添加标签"）是前端硬编码的系统按钮，具有以下特性：

1. **不参与编辑模式**: `isEditing` 始终为 `false`
2. **不显示删除按钮**: 组件内部判断 `tag.id === "添加标签"` 时不渲染删除按钮
3. **不响应长按**: 组件内部判断 `tag.id === "添加标签"` 时不触发 `onLongPress`
4. **始终可点击**: 点击打开添加标签弹窗

---

## 9. 完整数据流

```mermaid
sequenceDiagram
    actor User
    participant CatDetail as CatDetailPage
    participant TagItem as TagItem
    participant Hook as useDeleteCatTag
    participant Service as deleteCatTag
    participant RPC as remove_cat_tag
    participant DB as cat_tags表

    %% 进入编辑模式
    User->>TagItem: 长按标签
    TagItem->>CatDetail: onLongPress()
    CatDetail->>CatDetail: setState(tagEditMode: true)
    CatDetail->>TagItem: isEditing=true (prop更新)
    TagItem->>TagItem: 检查isAddTagButton
    TagItem->>TagItem: 启动颤动动画
    TagItem->>TagItem: 显示删除按钮

    %% 删除标签
    User->>TagItem: 点击叉叉按钮
    TagItem->>CatDetail: onDelete(tagId)
    CatDetail->>Hook: mutateAsync({tagId})
    Hook->>Hook: 乐观更新：从缓存移除标签
    Hook->>Service: deleteCatTag(catId, tagId)
    Service->>RPC: 调用RPC
    RPC->>DB: DELETE FROM cat_tags
    DB-->>RPC: 删除成功
    RPC-->>Service: 返回true
    Service-->>Hook: 返回true
    Hook-->>CatDetail: onSuccess
    CatDetail->>CatDetail: 显示成功提示

    %% 退出编辑模式
    User->>CatDetail: 点击空白区域
    CatDetail->>CatDetail: setState(tagEditMode: false)
    CatDetail->>TagItem: isEditing=false (prop更新)
    TagItem->>TagItem: 停止颤动动画
    TagItem->>TagItem: 隐藏删除按钮
```

---

## 10. 错误处理策略

| 场景 | 处理方式 | 用户体验 |
|------|----------|----------|
| 网络错误 | 乐观更新回滚 | 显示"网络错误，请重试" |
| 标签已被删除 | 静默处理，刷新数据 | 标签消失 |
| 添加标签按钮误操作 | 前端拦截 | 不显示删除按钮，不响应长按 |

---

## 11. 实现文件清单

### 新建文件
1. [`hooks/cat/use-delete-cat-tag.ts`](hooks/cat/use-delete-cat-tag.ts) - 删除标签Mutation Hook

### 修改文件
1. [`hooks/cat/index.ts`](hooks/cat/index.ts) - 导出新增Hook
2. [`services/cats.ts`](services/cats.ts) - 添加 `deleteCatTag` 函数
3. [`components/cat/tag-item.tsx`](components/cat/tag-item.tsx) - 支持编辑模式和删除功能，添加标签按钮特殊处理
4. [`components/cat/expandable-tag-list.tsx`](components/cat/expandable-tag-list.tsx) - 支持编辑模式状态传递
5. [`app/cat/[id].tsx`](app/cat/[id].tsx) - 集成编辑模式状态、删除功能
6. [`constants/theme.ts`](constants/theme.ts) - 扩展 `TAG_ITEM_THEME` 添加删除按钮颜色配置

### 数据库迁移
1. 创建 `remove_cat_tag` RPC函数（优化版本，单次DELETE操作）

---

## 12. 注意事项

1. **性能优化**: 颤动动画使用 `useNativeDriver: true` 确保流畅性
2. **可访问性**: 为删除按钮添加适当的 `accessibilityLabel`
3. **边界情况**: 处理快速连续点击删除按钮的情况（使用mutation的isPending状态）
4. **手势冲突**: 确保长按不会与ScrollView的滚动冲突
5. **系统标签**: 前端通过 `tag.id === "添加标签"` 判断，不需要后端返回 `is_system` 字段
6. **无需权限判断**: 能进入猫咪详情页的用户都已登录，不需要前端再做登录权限判断
7. **主题一致性**: 所有颜色值必须从 `constants/theme.ts` 获取，遵循项目主题系统规范
8. **代码风格**:
   - 使用 `type` 而非 `interface` 定义类型
   - 使用 `const theme = colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light` 模式获取主题配置
   - 通过 `theme.xxx` 引用颜色值，避免硬编码
