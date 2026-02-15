DROP FUNCTION IF EXISTS get_cats_with_stats(integer, integer, uuid, text);
CREATE OR REPLACE FUNCTION get_cats_with_stats(
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0,
    p_campus_id UUID DEFAULT NULL,
    p_search TEXT DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,
    breed cat_breed, -- 👈 1. 新增：返回类型定义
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
        cats.breed, -- 👈 2. 新增：字段查询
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

DROP FUNCTION IF EXISTS get_cat_by_id(UUID);
CREATE OR REPLACE FUNCTION get_cat_by_id(p_cat_id UUID)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    status cat_status,
    gender cat_gender,
    breed cat_breed, -- 👈 1. 新增：定义返回类型中的品种列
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
        cats.breed, -- 👈 2. 新增：查询品种字段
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
            SELECT COALESCE(jsonb_agg(img), '[]'::jsonb)
            FROM (
                SELECT ci.id, ci.url, ci.thumbnail_url, ci.width, ci.height
                FROM cat_images ci
                WHERE ci.cat_id = cats.id
                ORDER BY ci.sort_order ASC, ci.created_at DESC
            ) img
        ) as cover_images,
        (
            SELECT COALESCE(jsonb_agg(t), '[]'::jsonb)
            FROM (
                SELECT t.id, t.name, t.color
                FROM cat_tags ct
                JOIN tags t ON ct.tag_id = t.id
                WHERE ct.cat_id = cats.id
            ) t
        ) as tags,
        (
            SELECT jsonb_build_object(
                'id', u.id,
                'name', u.name,
                'avatar_url', u.avatar_url
            )
            FROM users u
            WHERE u.id = cats.created_by
        ) as created_by_user,
        (
            SELECT jsonb_build_object('id', un.id, 'name', un.name)
            FROM universities un
            WHERE un.id = cats.university_id
        ) as university,
        (
            SELECT jsonb_build_object('id', cp.id, 'name', cp.name)
            FROM campuses cp
            WHERE cp.id = cats.campus_id
        ) as campus,
        EXISTS (
            SELECT 1 FROM cat_likes cl
            WHERE cl.cat_id = cats.id
            AND cl.user_id = auth.uid()
        ) as is_liked
    FROM cats
    WHERE cats.id = p_cat_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP FUNCTION IF EXISTS toggle_cat_like(uuid);
CREATE OR REPLACE FUNCTION toggle_cat_like(p_cat_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id UUID;
    v_exists BOOLEAN;
BEGIN
    -- 1. 获取当前用户 ID
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- 2. 检查点赞是否存在 (通过明确指定表名消除 42702 歧义)
    SELECT EXISTS (
        SELECT 1 FROM public.cat_likes
        WHERE cat_likes.cat_id = p_cat_id
        AND cat_likes.user_id = v_user_id
    ) INTO v_exists;

    IF v_exists THEN
        -- 取消点赞
        DELETE FROM public.cat_likes
        WHERE cat_likes.cat_id = p_cat_id
        AND cat_likes.user_id = v_user_id;

        RETURN json_build_object('action', 'unliked');
    ELSE
        -- 新增点赞
        INSERT INTO public.cat_likes (cat_id, user_id)
        VALUES (p_cat_id, v_user_id);

        RETURN json_build_object('action', 'liked');
    END IF;
END;
$$;

-- =============================================
-- 1. 添加评论 (add_comment)
-- =============================================
CREATE OR REPLACE FUNCTION add_comment(
    p_cat_id UUID,
    p_content TEXT,
    p_parent_id UUID DEFAULT NULL,
    p_root_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID, content TEXT, created_at TIMESTAMPTZ, user_info JSONB
) AS $$
DECLARE
    v_new_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    INSERT INTO public.comments (cat_id, content, parent_id, root_comment_id, user_id)
    VALUES (p_cat_id, p_content, p_parent_id, p_root_id, auth.uid())
    RETURNING comments.id INTO v_new_id;

    RETURN QUERY
    SELECT
        c.id, c.content, c.created_at,
        jsonb_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url)
    FROM public.comments c
    JOIN public.users u ON c.user_id = u.id
    WHERE c.id = v_new_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 2. 获取当前用户信息 (get_current_user_profile)
-- =============================================
CREATE OR REPLACE FUNCTION get_current_user_profile()
RETURNS TABLE (
    id UUID,
    email TEXT,
    name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ,
    university_id UUID,
    university_name TEXT,
    campus_id UUID,
    campus_name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        u.id, u.email, u.name, u.avatar_url, u.created_at,
        un.id, un.name, cp.id, cp.name
    FROM public.users u
    LEFT JOIN public.universities un ON u.university_id = un.id
    LEFT JOIN public.campuses cp ON u.campus_id = cp.id
    WHERE u.id = auth.uid();
END;
$$;

-- =============================================
-- 3. 评论点赞切换 (toggle_comment_like) - 核心修复歧义
-- =============================================
CREATE OR REPLACE FUNCTION toggle_comment_like(p_comment_id UUID)
RETURNS TABLE(is_liked BOOLEAN, likes_count BIGINT) AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_exists BOOLEAN;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User must be logged in';
    END IF;

    SELECT EXISTS(
        SELECT 1 FROM public.comment_likes cl
        WHERE cl.comment_id = p_comment_id AND cl.user_id = v_user_id
    ) INTO v_exists;

    IF v_exists THEN
        DELETE FROM public.comment_likes cl WHERE cl.comment_id = p_comment_id AND cl.user_id = v_user_id;
    ELSE
        INSERT INTO public.comment_likes (comment_id, user_id) VALUES (p_comment_id, v_user_id);
    END IF;

    -- 实时返回结果，避免使用 comments 表里不准确的字段
    RETURN QUERY
    SELECT
        NOT v_exists,
        (SELECT COUNT(*) FROM public.comment_likes cl WHERE cl.comment_id = p_comment_id)::BIGINT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 获取评论列表 (get_comments_with_stats) - 支持分页
-- =============================================
DROP FUNCTION IF EXISTS get_comments_with_stats(UUID, UUID, INT, INT);
CREATE OR REPLACE FUNCTION get_comments_with_stats(
    p_cat_id UUID DEFAULT NULL,
    p_root_comment_id UUID DEFAULT NULL,
    p_limit INT DEFAULT 20,
    p_offset INT DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    content TEXT,
    created_at TIMESTAMPTZ,
    user_id UUID,
    user_info JSONB,
    parent_id UUID,
    root_comment_id UUID,
    likes_count BIGINT,
    is_liked BOOLEAN,
    reply_to_user JSONB,
    reply_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id,
        c.content,
        c.created_at,
        c.user_id,
        jsonb_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url),
        c.parent_id,
        c.root_comment_id,
        -- 实时统计点赞
        (SELECT COUNT(*) FROM public.comment_likes cl WHERE cl.comment_id = c.id)::BIGINT,
        EXISTS (
            SELECT 1 FROM public.comment_likes cl
            WHERE cl.comment_id = c.id AND cl.user_id = auth.uid()
        ),
        (
            SELECT jsonb_build_object('id', pu.id, 'name', pu.name)
            FROM public.comments pc
            JOIN public.users pu ON pc.user_id = pu.id
            WHERE pc.id = c.parent_id
        ),
        -- 实时统计子回复
        (SELECT COUNT(*) FROM public.comments rc WHERE rc.root_comment_id = c.id)::BIGINT
    FROM public.comments c
    LEFT JOIN public.users u ON c.user_id = u.id
    WHERE
        (p_cat_id IS NOT NULL AND c.cat_id = p_cat_id AND c.parent_id IS NULL AND p_root_comment_id IS NULL)
        OR
        (p_root_comment_id IS NOT NULL AND c.root_comment_id = p_root_comment_id)
    ORDER BY
        (p_root_comment_id IS NULL) DESC, -- 顶级评论排序逻辑
        c.created_at DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 通用更新函数 (update_cat) - 已支持 breed
-- =============================================
DROP FUNCTION IF EXISTS update_cat(UUID, JSONB);
CREATE OR REPLACE FUNCTION update_cat(
    p_cat_id UUID,
    p_updates JSONB
)
RETURNS SETOF public.cats
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_record public.cats%ROWTYPE;
BEGIN
    -- 1. 权限检查
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    -- 2. 执行更新
    UPDATE public.cats
    SET
        name = COALESCE((p_updates->>'name'), name),
        description = COALESCE((p_updates->>'description'), description),
        location_name = COALESCE((p_updates->>'location_name'), location_name),
        gender = CASE
            WHEN p_updates ? 'gender' THEN (p_updates->>'gender')::public.cat_gender
            ELSE gender
        END,
        status = CASE
            WHEN p_updates ? 'status' THEN (p_updates->>'status')::public.cat_status
            ELSE status
        END,
        -- 👇 新增 breed 字段处理
        breed = CASE
            WHEN p_updates ? 'breed' THEN (p_updates->>'breed')::public.cat_breed
            ELSE breed
        END,
        is_neutered = CASE
            WHEN p_updates ? 'is_neutered' THEN (p_updates->>'is_neutered')::BOOLEAN
            ELSE is_neutered
        END,
        updated_at = NOW()
    WHERE id = p_cat_id
    RETURNING * INTO v_record;

    -- 3. 返回更新后的行
    IF v_record.id IS NOT NULL THEN
        RETURN NEXT v_record;
    END IF;
END;
$$;

-- 1. 获取启用的大学列表
CREATE OR REPLACE FUNCTION get_active_universities()
RETURNS TABLE (
    id UUID,
    name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT u.id, u.name
    FROM public.universities u
    WHERE u.is_active = true
    ORDER BY u.name;
END;
$$;

-- 2. 获取特定大学下启用的校区列表
CREATE OR REPLACE FUNCTION get_active_campuses(target_university_id UUID)
RETURNS TABLE (
    id UUID,
    university_id UUID,
    name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT c.id, c.university_id, c.name
    FROM public.campuses c
    WHERE c.university_id = target_university_id
      AND c.is_active = true
    ORDER BY c.name;
END;
$$;

DROP FUNCTION IF EXISTS add_cat_tag(UUID, TEXT);
CREATE OR REPLACE FUNCTION add_cat_tag(
    p_cat_id UUID,
    p_tag_name TEXT
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    color TEXT,
    created_at TIMESTAMPTZ
) AS $$
DECLARE
    v_tag_id UUID;
    v_tag_color TEXT;
    v_colors TEXT[] := ARRAY['#FF9500', '#FF2D55', '#5856D6', '#34C759', '#5AC8FA', '#AF52DE'];
BEGIN
    -- 1. 严格查重
    IF EXISTS (
        SELECT 1 FROM public.cat_tags ct
        JOIN public.tags t ON ct.tag_id = t.id
        WHERE ct.cat_id = p_cat_id AND LOWER(TRIM(t.name)) = LOWER(TRIM(p_tag_name))
    ) THEN
        RAISE EXCEPTION 'DUPLICATE_TAG';
    END IF;

    -- 2. 获取或创建标签
    SELECT t.id, t.color INTO v_tag_id, v_tag_color
    FROM public.tags t
    WHERE LOWER(t.name) = LOWER(TRIM(p_tag_name));

    IF v_tag_id IS NULL THEN
        v_tag_color := v_colors[floor(random() * array_length(v_colors, 1) + 1)];
        INSERT INTO public.tags (name, color)
        VALUES (TRIM(p_tag_name), v_tag_color)
        RETURNING tags.id, tags.color INTO v_tag_id, v_tag_color;
    END IF;

    -- 3. 建立关联
    INSERT INTO public.cat_tags (cat_id, tag_id) VALUES (p_cat_id, v_tag_id);

    -- 4. 返回 TABLE 格式数据
    RETURN QUERY
    SELECT v_tag_id, TRIM(p_tag_name), v_tag_color, NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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

DROP FUNCTION IF EXISTS add_cat_image(uuid, text, text, int, int);
CREATE OR REPLACE FUNCTION add_cat_image(
  p_cat_id uuid,
  p_url text,
  p_thumbnail_url text,
  p_width int,
  p_height int
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_lock_id bigint;
  v_new_id uuid;  -- 用于接收 RETURNING 的 ID
BEGIN
  -- 权限校验
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 获取 Advisory Lock
  v_lock_id := ('x' || substr(md5(p_cat_id::text), 1, 16))::bit(64)::bigint;
  PERFORM pg_advisory_xact_lock(v_lock_id);

  -- 腾空位
  UPDATE public.cat_images
  SET sort_order = sort_order + 1
  WHERE cat_id = p_cat_id;

  -- 插入新图，并用 RETURNING 获取 ID
  INSERT INTO public.cat_images (
    cat_id, url, thumbnail_url, width, height, sort_order
  ) VALUES (
    p_cat_id, p_url, p_thumbnail_url, p_width, p_height, 0
  )
  RETURNING id INTO v_new_id;  -- ✅ 关键修复：获取 UUID

  RETURN json_build_object('success', true, 'id', v_new_id);
END;
$$;

DROP FUNCTION IF EXISTS create_cat(text, cat_breed, cat_gender, boolean, text, text, uuid, uuid, uuid);
CREATE OR REPLACE FUNCTION create_cat(
    p_name TEXT,
    p_breed public.cat_breed,
    p_gender public.cat_gender,
    p_is_neutered BOOLEAN,
    p_location_name TEXT,
    p_description TEXT,
    p_campus_id UUID,
    p_university_id UUID DEFAULT NULL,
    p_status public.cat_status DEFAULT 'campus'::public.cat_status
)
RETURNS SETOF public.cats AS $$
DECLARE
    v_user_id UUID;
    v_final_university_id UUID;
BEGIN
    -- 1. 安全检查：必须登录
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized: 用户未登录';
    END IF;

    -- 2. 数据补全逻辑
    -- 如果未传 university_id，尝试从校区表自动推导
    IF p_university_id IS NULL THEN
        SELECT university_id INTO v_final_university_id
        FROM public.campuses
        WHERE id = p_campus_id;
    ELSE
        v_final_university_id := p_university_id;
    END IF;

    -- 3. 执行插入
    RETURN QUERY
    INSERT INTO public.cats (
        name,
        breed,
        gender,
        is_neutered,
        location_name,
        description,
        status,
        campus_id,
        university_id,
        created_by,
        last_active_at -- 新创建的猫应当即刻置顶
    )
    VALUES (
        TRIM(p_name),
        p_breed,
        p_gender,
        p_is_neutered,
        TRIM(p_location_name),
        TRIM(p_description),
        p_status,
        p_campus_id,
        v_final_university_id,
        v_user_id,
        NOW()
    )
    RETURNING *;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP FUNCTION IF EXISTS get_cat_audit_logs(UUID, INT, INT);
CREATE OR REPLACE FUNCTION get_cat_audit_logs(
  p_cat_id UUID,
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id TEXT,
  action audit_action,
  field audit_field,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ,
  user_id UUID,
  user_name TEXT,
  user_avatar TEXT
)
LANGUAGE sql
AS $$
  SELECT
    'audit_' || cal.id::TEXT AS id,
    cal.action,
    cal.field,
    cal.old_value,
    cal.new_value,
    cal.created_at,
    cal.user_id,
    u.name,
    u.avatar_url
  FROM cat_audit_logs cal
  JOIN users u ON cal.user_id = u.id
  WHERE cal.cat_id = p_cat_id
  ORDER BY cal.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
$$;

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
