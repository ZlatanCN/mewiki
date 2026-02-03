# Create Cat Profile - Learnings

## 2026-02-03 - Implementation Complete

### 成功模式

1. **类型安全设计**
   - 使用 `CreateCatForm & { ... }` 模式从 Zod schema 扩展类型
   - 避免重复定义表单字段，实现单一事实来源
   - 使用数据库枚举类型 `Enums<"cat_breed">` 确保类型安全

2. **代码风格规范**
   - 单一 state 对象管理：`const [state, setState] = useState({...})`
   - 函数式更新：`setState(prev => ({...prev, ...}))`
   - 所有颜色从 theme 引入，禁止硬编码

3. **RPC 函数设计**
   - 自动认证：从 `auth.uid()` 获取当前用户
   - 自动推导：从 `campus_id` 推导 `university_id`
   - 自动置顶：设置 `last_active_at = NOW()`
   - 输入清理：使用 `TRIM()` 清理用户输入

### 文件结构

```
lib/validations.ts          - createCatSchema, CreateCatForm
services/cats.ts            - createCat service function
hooks/cat/use-create-cat.ts - useCreateCat hook
hooks/cat/index.ts          - 导出 useCreateCat
components/cat/add-cat-modal.tsx - AddCatModal component
constants/theme.ts          - ADD_CAT_MODAL_THEME
app/(tabs)/home.tsx         - 集成 AddCatModal
```

### 技术决策

- 使用 React Hook Form + Zod 进行表单验证
- 使用 React Query 进行数据获取和缓存管理
- 复用现有的照片上传逻辑（getSignedUploadUrl, uploadToR2）
- Modal UI 遵循现有模式（底部弹窗、拖拽条、键盘避让）

### 验证结果

- ✅ bun tsc --noEmit 通过
- ✅ 所有文件已创建
- ✅ 代码风格符合要求
