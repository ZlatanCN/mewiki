
-- 1. 校园系统优化 (支持注册页面的快速检索)
-- =============================================
-- 优化 get_active_universities
CREATE INDEX idx_universities_active_name ON universities(is_active, name) WHERE is_active = true;

-- 优化 get_active_campuses
CREATE INDEX idx_campuses_uni_active ON campuses(university_id, is_active, name);

-- =============================================
-- 2. 用户系统索引 (支持登录和 Profile RPC)
-- =============================================
CREATE INDEX idx_users_id_email ON users(id, email);
CREATE INDEX idx_users_location_lookup ON users(university_id, campus_id);

-- =============================================
-- 3. 猫咪核心索引 (支持 get_cats_with_stats)
-- =============================================
-- 复合索引：支持校区过滤 + 活跃时间排序 (这是首页最关键的索引)
CREATE INDEX idx_cats_campus_active_at ON cats(campus_id, last_active_at DESC);

-- 支持大学层面的全局查询
CREATE INDEX idx_cats_university_active_at ON cats(university_id, last_active_at DESC);

-- 状态过滤索引
CREATE INDEX idx_cats_status ON cats(status);

-- =============================================
-- 4. 关联表性能优化 (支持 JSONB 聚合查询)
-- =============================================

-- 优化图片加载 (按 sort_order 排序)
CREATE INDEX idx_cat_images_cat_sort ON cat_images(cat_id, sort_order ASC);

-- 优化标签关联查询
CREATE INDEX idx_cat_tags_composite ON cat_tags(cat_id, tag_id);

-- =============================================
-- 5. 互动系统索引 (支持评论树和点赞状态)
-- =============================================

-- 优化 get_comments_with_stats (支持根评论/子评论分层加载)
CREATE INDEX idx_comments_cat_root_created ON comments(cat_id, root_comment_id, created_at ASC);

-- 优化点赞检查 (EXISTS 查询)
CREATE INDEX idx_cat_likes_user_cat ON cat_likes(user_id, cat_id);
CREATE INDEX idx_comment_likes_user_comment ON comment_likes(user_id, comment_id);
