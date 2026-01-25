# Draft: 认证迁移至 TanStack Query

## 当前问题诊断

### 现有实现问题

- **认证状态混乱**: 手动 `setIsAuthenticated(true)` 与 Supabase session 不同步
- **白屏根因**: 认证状态竞态条件，路由守卫在 session 初始化前执行
- **缺乏统一缓存**: 用户数据分散在 context 和 AsyncStorage 中
- **错误处理不完善**: 认证失败没有统一处理机制
- **会话管理缺陷**: 登出时手动清理 AsyncStorage，容易遗漏

### 技术栈分析

- **框架**: Expo Router (SDK 需确认)
- **认证**: Supabase Auth
- **状态管理**: 手动 Context + AsyncStorage
- **数据获取**: 已配置 TanStack Query（仅用于业务数据）
- **路由保护**: Stack.Protected 基础实现

## 研究发现

### Expo Router 最佳实践

- **Redirect 组件**: 适用于简单重定向场景
- **Protected Routes**: 推荐使用文件结构分组 `(protected)`
- **路由守卫**: 基于 guard 属性的声明式保护

### TanStack Query 认证模式

- **useMutation**: 登录/注册/登出操作
- **useQuery**: 用户数据和会话状态
- **缓存策略**: staleTime 和手动缓存更新
- **错误恢复**: 内置重试和错误边界

### Supabase 集成建议

- **Auth State Sync**: 监听 onAuthStateChange 同步到 Query Cache
- **Session 管理**: 利用 Supabase 自动刷新机制
- **错误处理**: 统一的认证错误处理

## 迁移策略

### 阶段1: 创建认证 Hooks

- useLogin/useRegister/useLogout mutations
- useUser/useSession queries
- useAuthStateSync 监听器

### 阶段2: 重构 Auth Context

- 移除手动状态管理
- 从 Query Cache 读取状态
- 提供统一的 status (loading/authenticated/unauthenticated)

### 阶段3: 改进路由保护

- 基于用户状态的动态保护
- 细粒度权限控制
- 优雅的重定向处理

### 阶段4: 统一错误处理

- 认证错误的用户反馈
- 网络错误的重试机制
- 全局错误边界

### 阶段5: 清理和优化

- 移除冗余的 AsyncStorage 操作
- 优化缓存策略
- 完善类型定义

## 关键决策点

1. **文件结构**: 是否采用 `(protected)` 分组模式
2. **缓存策略**: 用户数据的 staleTime 和缓存策略
3. **错误处理**: 全局错误边界的实现方式
4. **迁移策略**: 渐进式迁移还是一次性重构

## 技术约束

- **向后兼容**: 避免破坏现有功能
- **类型安全**: 完整的 TypeScript 支持
- **性能优化**: 避免不必要的重新渲染
- **离线支持**: 考虑网络断开场景

## 成功指标

- 白屏问题完全解决
- 认证状态一致性
- 用户体验流畅
- 代码可维护性提升
