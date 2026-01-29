
-- 0. 清理旧函数与表配置
-- =============================================
DROP FUNCTION IF EXISTS toggle_cat_like(uuid);

-- =============================================
-- 1. 基础表 RLS 配置 (Universities, Campuses, Tags)
-- =============================================
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Universities" ON universities;
CREATE POLICY "Public Read Universities" ON universities FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public Read Campuses" ON campuses;
CREATE POLICY "Public Read Campuses" ON campuses FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public Read Tags" ON tags;
CREATE POLICY "Public Read Tags" ON tags FOR SELECT USING (true);

-- =============================================
-- 2. 用户系统 (Users) & 触发器
-- =============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view basic profiles" ON users;
CREATE POLICY "Public view basic profiles" ON users FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- 自动同步 Auth 用户到 Public.users 的触发器
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url, university_id, campus_id, is_active, is_admin)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), '新同学'),
    new.raw_user_meta_data->>'avatar_url',
    (new.raw_user_meta_data->>'university_id')::uuid,
    (new.raw_user_meta_data->>'campus_id')::uuid,
    true, false
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 3. 猫咪系统 (Cats & Images)
-- =============================================
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view cats" ON cats;
CREATE POLICY "Anyone can view cats" ON cats FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create cats" ON cats;
CREATE POLICY "Authenticated users can create cats" ON cats FOR INSERT WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "Creators can manage own cats" ON cats;
CREATE POLICY "Creators can manage own cats" ON cats FOR ALL USING (auth.uid() = created_by);

DROP POLICY IF EXISTS "Anyone can view cat images" ON cat_images;
CREATE POLICY "Anyone can view cat images" ON cat_images FOR SELECT USING (true);

DROP POLICY IF EXISTS "Creators can manage own cat images" ON cat_images;
CREATE POLICY "Creators can manage own cat images" ON cat_images FOR ALL USING (
    EXISTS (SELECT 1 FROM cats WHERE id = cat_images.cat_id AND created_by = auth.uid())
);

-- =============================================
-- 4. 互动系统 (Comments & Likes) - 核心修正区
-- =============================================
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;

-- 评论策略
DROP POLICY IF EXISTS "Anyone can view comments" ON comments;
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can post" ON comments;
CREATE POLICY "Authenticated users can post" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authors can manage own comments" ON comments;
CREATE POLICY "Authors can manage own comments" ON comments FOR ALL USING (auth.uid() = user_id);

-- 猫咪点赞策略 (修正了 FOR ALL 无法处理 INSERT 的问题)
DROP POLICY IF EXISTS "Anyone can view likes" ON cat_likes;
CREATE POLICY "Anyone can view likes" ON cat_likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own cat likes" ON cat_likes;
CREATE POLICY "Users can insert own cat likes" ON cat_likes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cat likes" ON cat_likes;
CREATE POLICY "Users can delete own cat likes" ON cat_likes FOR DELETE USING (auth.uid() = user_id);

-- 评论点赞策略 (同步修正)
DROP POLICY IF EXISTS "Anyone can view comment likes" ON comment_likes;
CREATE POLICY "Anyone can view comment likes" ON comment_likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own comment likes" ON comment_likes;
CREATE POLICY "Users can insert own comment likes" ON comment_likes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own comment likes" ON comment_likes;
CREATE POLICY "Users can delete own comment likes" ON comment_likes FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 5. RPC 函数：切换点赞 (Toggle Like)
-- =============================================
CREATE OR REPLACE FUNCTION toggle_cat_like(p_cat_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER -- 确保以创建者权限执行，规避部分权限陷阱
AS $$
DECLARE
    v_user_id UUID;
    v_exists BOOLEAN;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- 检查是否已点赞
    SELECT EXISTS (
        SELECT 1 FROM public.cat_likes 
        WHERE cat_id = p_cat_id AND user_id = v_user_id
    ) INTO v_exists;

    IF v_exists THEN
        DELETE FROM public.cat_likes 
        WHERE cat_id = p_cat_id AND user_id = v_user_id;
        RETURN json_build_object('action', 'unliked', 'cat_id', p_cat_id);
    ELSE
        INSERT INTO public.cat_likes (cat_id, user_id)
        VALUES (p_cat_id, v_user_id);
        RETURN json_build_object('action', 'liked', 'cat_id', p_cat_id);
    END IF;
END;
$$;
