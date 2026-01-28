# 首页搜索功能架构设计

## 需求概述

在首页顶部实现一个可随滑动隐藏/点击展开的搜索框，用于搜索猫咪。搜索范围包括：猫咪名称、描述、位置。

## 技术方案

基于用户提供的现有 RPC，添加 `p_search` 参数实现搜索功能。

## 架构分层设计

### 1. 数据库层 (PostgreSQL)

修改 `get_cats_with_stats` RPC，添加 `p_search` 参数：

```sql
DROP FUNCTION IF EXISTS get_cats_with_stats(integer, integer, uuid);
CREATE OR REPLACE FUNCTION get_cats_with_stats(
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0,
    p_campus_id UUID DEFAULT NULL,
    p_search TEXT DEFAULT NULL  -- 新增搜索参数
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,
    is_neutered BOOLEAN,
    location_name TEXT,
    university_id UUID,
    campus_id UUID,
    likes_count BIGINT,
    last_active_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    cover_images JSONB,
    tags JSONB,
    created_by_user JSONB,
    university JSONB,
    campus JSONB,
    is_liked BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cats.id,
        cats.name,
        cats.description,
        cats.status,
        cats.gender,
        cats.is_neutered,
        cats.location_name,
        cats.university_id,
        cats.campus_id,
        (SELECT COUNT(*) FROM public.cat_likes cl WHERE cl.cat_id = cats.id)::BIGINT as likes_count,
        cats.last_active_at,
        cats.created_by,
        cats.created_at,
        cats.updated_at,
        (
            SELECT COALESCE(jsonb_agg(
                jsonb_build_object(
                    'id', ci.id,
                    'url', ci.url,
                    'thumbnail_url', ci.thumbnail_url,
                    'width', ci.width,
                    'height', ci.height
                ) ORDER BY ci.sort_order
            ), '[]'::jsonb)
            FROM cat_images ci
            WHERE ci.cat_id = cats.id
        ) as cover_images,
        (
            SELECT COALESCE(jsonb_agg(
                jsonb_build_object(
                    'id', t.id,
                    'name', t.name,
                    'color', t.color
                )
            ), '[]'::jsonb)
            FROM cat_tags ct
            JOIN tags t ON ct.tag_id = t.id
            WHERE ct.cat_id = cats.id
        ) as tags,
        (
            SELECT jsonb_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url)
            FROM users u WHERE u.id = cats.created_by
        ) as created_by_user,
        (
            SELECT jsonb_build_object('id', u.id, 'name', u.name)
            FROM universities u WHERE u.id = cats.university_id
        ) as university,
        (
            SELECT jsonb_build_object('id', c.id, 'name', c.name)
            FROM campuses c WHERE c.id = cats.campus_id
        ) as campus,
        EXISTS (
            SELECT 1 FROM cat_likes cl
            WHERE cl.cat_id = cats.id
            AND cl.user_id = auth.uid()
        ) as is_liked
    FROM cats
    WHERE 
        (p_campus_id IS NULL OR cats.campus_id = p_campus_id)
        AND
        (p_search IS NULL OR 
         cats.name ILIKE '%' || p_search || '%' OR 
         cats.description ILIKE '%' || p_search || '%' OR
         cats.location_name ILIKE '%' || p_search || '%')
    ORDER BY cats.last_active_at DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**说明**：
- 使用 `ILIKE` 实现不区分大小写的模糊搜索
- 搜索范围：`name`, `description`, `location_name`
- `p_search IS NULL` 时返回所有结果（保持原有行为）

### 2. Service 层

修改 `services/cats.ts`：

```typescript
const getCats = async ({
  pageParam = 0,
  campusId,
  search,
}: { pageParam?: number; campusId?: string; search?: string } = {}) => {
  const { data, error } = await supabase.rpc("get_cats_with_stats", {
    p_limit: 20,
    p_offset: pageParam * 20,
    p_campus_id: campusId || undefined,
    p_search: search || undefined,
  });

  if (error) {
    throw error;
  }

  return data;
};
```

### 3. Hook 层

修改 `hooks/cat/use-cats.ts`：

```typescript
const useCats = (search?: string) => {
  const { data: user, isLoading: isUserLoading } = useUser();
  const campusId = user?.campus_id;

  return useInfiniteQuery<CatWithStats[]>({
    queryKey: ["cats", { campusId, search }],
    queryFn: ({ pageParam = 0 }) =>
      getCats({
        pageParam: pageParam as number,
        campusId: campusId || undefined,
        search,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < 20) return undefined;
      return allPages.length;
    },
    enabled: !isUserLoading,
  });
};
```

**关键点**：
- `search` 参数加入 `queryKey`
- 当 `search` 变化时，React Query 自动识别为新查询，重置 `pageParam` 并重新获取

### 4. 防抖 Hook

新建 `hooks/use-debounce.ts`：

```typescript
import { useState, useEffect } from "react";

const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export { useDebounce };
```

### 5. UI 层 - 搜索组件

新建 `components/ui/floating-search-bar.tsx`：

```typescript
type CollapsibleSearchBarState = {
  isExpanded: boolean;
  isVisible: boolean;  // 随滑动隐藏/显示
  searchValue: string;
};

type CollapsibleSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onVisibilityChange?: (isVisible: boolean) => void;
  placeholder?: string;
};

const CollapsibleSearchBar = ({
  value,
  onChangeText,
  onVisibilityChange,
  placeholder = "搜索猫咪...",
}: CollapsibleSearchBarProps) => {
  const [state, setState] = useState<CollapsibleSearchBarState>({
    isExpanded: false,
    isVisible: true,
    searchValue: value,
  });

  // 处理展开/折叠
  const handleToggleExpand = () => {
    setState((prevState) => ({
      ...prevState,
      isExpanded: !prevState.isExpanded,
    }));
  };

  // 处理输入变化
  const handleChangeText = (text: string) => {
    setState((prevState) => ({
      ...prevState,
      searchValue: text,
    }));
    onChangeText(text);
  };

  // 随列表滑动隐藏/显示
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    const isVisible = currentOffset <= 0 || currentOffset < lastScrollOffset;
    
    if (isVisible !== state.isVisible) {
      setState((prevState) => ({
        ...prevState,
        isVisible,
      }));
      onVisibilityChange?.(isVisible);
    }
    lastScrollOffset = currentOffset;
  };

  // 渲染逻辑...
};
```

### 6. UI 层 - 首页集成

修改 `app/(tabs)/home.tsx`：

```typescript
type HomePageState = {
  searchInput: string;
  isSearchVisible: boolean;
};

const HomePage = () => {
  const [state, setState] = useState<HomePageState>({
    searchInput: "",
    isSearchVisible: true,
  });
  
  // 防抖搜索关键词
  const debouncedSearch = useDebounce(state.searchInput, 300);
  
  // 传入搜索参数
  const { data, fetchNextPage, hasNextPage, isLoading, refetch } = useCats(debouncedSearch);
  
  const cats = data?.pages.flat() ?? [];

  // 监听搜索变化，自动回到顶部
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [debouncedSearch]);

  // 处理搜索输入变化
  const handleSearchChange = (text: string) => {
    setState((prevState) => ({
      ...prevState,
      searchInput: text,
    }));
  };

  // 处理搜索栏可见性变化
  const handleSearchVisibilityChange = (isVisible: boolean) => {
    setState((prevState) => ({
      ...prevState,
      isSearchVisible: isVisible,
    }));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 搜索栏 */}
      <CollapsibleSearchBar
        value={state.searchInput}
        onChangeText={handleSearchChange}
        onVisibilityChange={handleSearchVisibilityChange}
      />
      
      <FlashList
        ref={listRef}
        data={cats}
        onScroll={handleScroll}  // 搜索栏组件需要监听滚动
        // ... 其他配置
      />
    </SafeAreaView>
  );
};
```

## 数据流

```
用户输入 → searchInput (立即更新UI) 
    ↓
防抖 300ms
    ↓
debouncedSearch 变化
    ↓
queryKey 变化 ["cats", { campusId, search }]
    ↓
React Query 识别为新查询 → 自动重置 pageParam=0 → 发起请求
    ↓
useEffect 监听 debouncedSearch → FlashList 滚动到顶部
    ↓
渲染搜索结果
```

## 实现文件清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `services/cats.ts` | 修改 | getCats 添加 search 参数 |
| `hooks/cat/use-cats.ts` | 修改 | useCats 接受 search 参数，加入 queryKey |
| `hooks/use-debounce.ts` | 新建 | 防抖 hook |
| `components/ui/floating-search-bar.tsx` | 新建 | 可随滑动隐藏/点击展开的搜索栏组件 |
| `app/(tabs)/home.tsx` | 修改 | 集成搜索功能，使用 object 管理 state |

## 数据库 RPC 修改参考

以下 SQL 供参考，用户自行在 Supabase 中执行：

```sql
DROP FUNCTION IF EXISTS get_cats_with_stats(integer, integer, uuid);
CREATE OR REPLACE FUNCTION get_cats_with_stats(
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0,
    p_campus_id UUID DEFAULT NULL,
    p_search TEXT DEFAULT NULL  -- 新增搜索参数
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,
    is_neutered BOOLEAN,
    location_name TEXT,
    university_id UUID,
    campus_id UUID,
    likes_count BIGINT,
    last_active_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    cover_images JSONB,
    tags JSONB,
    created_by_user JSONB,
    university JSONB,
    campus JSONB,
    is_liked BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cats.id,
        cats.name,
        cats.description,
        cats.status,
        cats.gender,
        cats.is_neutered,
        cats.location_name,
        cats.university_id,
        cats.campus_id,
        (SELECT COUNT(*) FROM public.cat_likes cl WHERE cl.cat_id = cats.id)::BIGINT as likes_count,
        cats.last_active_at,
        cats.created_by,
        cats.created_at,
        cats.updated_at,
        (
            SELECT COALESCE(jsonb_agg(
                jsonb_build_object(
                    'id', ci.id,
                    'url', ci.url,
                    'thumbnail_url', ci.thumbnail_url,
                    'width', ci.width,
                    'height', ci.height
                ) ORDER BY ci.sort_order
            ), '[]'::jsonb)
            FROM cat_images ci
            WHERE ci.cat_id = cats.id
        ) as cover_images,
        (
            SELECT COALESCE(jsonb_agg(
                jsonb_build_object(
                    'id', t.id,
                    'name', t.name,
                    'color', t.color
                )
            ), '[]'::jsonb)
            FROM cat_tags ct
            JOIN tags t ON ct.tag_id = t.id
            WHERE ct.cat_id = cats.id
        ) as tags,
        (
            SELECT jsonb_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url)
            FROM users u WHERE u.id = cats.created_by
        ) as created_by_user,
        (
            SELECT jsonb_build_object('id', u.id, 'name', u.name)
            FROM universities u WHERE u.id = cats.university_id
        ) as university,
        (
            SELECT jsonb_build_object('id', c.id, 'name', c.name)
            FROM campuses c WHERE c.id = cats.campus_id
        ) as campus,
        EXISTS (
            SELECT 1 FROM cat_likes cl
            WHERE cl.cat_id = cats.id
            AND cl.user_id = auth.uid()
        ) as is_liked
    FROM cats
    WHERE 
        (p_campus_id IS NULL OR cats.campus_id = p_campus_id)
        AND
        (p_search IS NULL OR 
         cats.name ILIKE '%' || p_search || '%' OR 
         cats.description ILIKE '%' || p_search || '%' OR
         cats.location_name ILIKE '%' || p_search || '%')
    ORDER BY cats.last_active_at DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**注意**：`types/database.types.ts` 使用 Supabase CLI 自动生成，无需手动修改。

## 注意事项

1. **性能优化**：考虑为 `cats.name`, `cats.description` 添加 GIN 索引加速搜索
2. **空状态处理**：搜索无结果时显示空状态提示
3. **清除搜索**：提供清除按钮，清空搜索词后显示全部猫咪
4. **加载状态**：搜索时显示加载指示器
