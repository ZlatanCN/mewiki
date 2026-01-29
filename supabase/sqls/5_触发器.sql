-- 1. 创建或更新触发器函数
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (
    id, 
    email, 
    name, 
    avatar_url,
    university_id, 
    campus_id,
    is_active,
    is_admin
  )
  VALUES (
    new.id, 
    new.email, 
    -- 优先级：Metadata里的name > Email前缀 > '新同学'
    COALESCE(
      new.raw_user_meta_data->>'name', 
      split_part(new.email, '@', 1), 
      '新同学'
    ),
    new.raw_user_meta_data->>'avatar_url',
    (new.raw_user_meta_data->>'university_id')::uuid,
    (new.raw_user_meta_data->>'campus_id')::uuid,
    true,  -- 默认激活
    false  -- 默认非管理员
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. 重新绑定触发器
-- 先删除旧的防止冲突
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 绑定到 auth.users 表
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
