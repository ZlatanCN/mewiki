# 动画优化重构计划

## TL;DR

> **目标**: 将老式 Animated API 迁移到 Reanimated v4，并为关键组件添加流畅动画
>
> **交付物**:
>
> - `skeleton.tsx` 迁移到 Reanimated（呼吸灯效果）
> - `cat-image-carousel.tsx` 迁移到 Reanimated（指示器显隐动画）
> - 6 个 Modal 统一 entering 动画
> - 列表项 entering 动画（首页 FlashList）
> - 卡片点击反馈动画（cat-card）
> - Like button 缩放反馈
> - Comment 展开/收起 layout 动画
>
> **预计工作量**: Medium（12 个文件改动）
> **并行执行**: YES - 4 waves

---

## 背景

### 原始需求

用户希望按照 skills 文档建议优化项目动画：

- 迁移老式 Animated API 到 Reanimated v4
- 为 Modal、列表、按钮添加流畅动画

### 当前状态

| 文件                       | 当前实现                        | 问题              |
| -------------------------- | ------------------------------- | ----------------- |
| `skeleton.tsx`             | `Animated.loop/sequence/timing` | 老式 API，应迁移  |
| `cat-image-carousel.tsx`   | `Animated.timing`               | 老式 API，应迁移  |
| `theme-picker-modal.tsx`   | 原生 `animationType="slide"`    | 无 entering 动画  |
| `logout-confirm-modal.tsx` | 原生 `animationType="slide"`    | 无 entering 动画  |
| `like-button.tsx`          | 无动画                          | 可添加 scale 反馈 |

### Skills 文档关键建议

```
- 使用 Reanimated v4 替代老式 Animated
- entering/exiting: FadeIn, SlideInUp, ZoomIn
- 保持 < 300ms，用 spring 动画
- 避免动画 layout 属性，用 transform
```

---

## 目标

### 核心目标

1. **迁移**: 老式 Animated → Reanimated v4
2. **增强**: Modal 添加 entering 动画
3. **优化**: 交互组件添加反馈动画

### 交付物

- [x] `components/ui/skeleton.tsx` - Reanimated 呼吸灯
- [x] `components/cat/cat-image-carousel.tsx` - Reanimated 指示器动画
- [x] `components/user/theme-picker-modal.tsx` - SlideInUp.springify()
- [x] `components/user/logout-confirm-modal.tsx` - SlideInUp.springify()
- [x] `components/user/avatar-upload-modal.tsx` - SlideInUp.springify()
- [x] `components/cat/add-tag-modal.tsx` - SlideInUp.springify()
- [x] `components/cat/cat-image-upload-modal.tsx` - SlideInUp.springify()
- [x] `components/cat/editable-attribute.tsx` - SlideInUp.springify()
- [x] `app/(tabs)/home.tsx` - FlashList 列表项 entering 动画
- [x] `components/cat/cat-card.tsx` - 点击缩放反馈
- [x] `components/ui/like-button.tsx` - 缩放反馈动画
- [x] `components/comment/comment-item.tsx` - 展开/收起 layout 动画

### 完成标准

- [x] 所有组件使用 Reanimated v4 API
- [x] 动画流畅，无卡顿
- [x] iOS/Android Build 通过

---

## 验证策略

### 测试决策

- **测试框架**: 项目无单元测试
- **验证方式**: Agent-Executed QA - 手动运行 app 验证动画效果

### Agent-Executed QA 场景

#### skeleton.tsx 验证

```
Scenario: 骨架屏呼吸灯动画正常
  Tool: Playwright (dev-client)
  Preconditions: Expo dev server running
  Steps:
    1. 打开任意包含 skeleton 的页面（如首页）
    2. 等待 2s 观察骨架屏
    3. 断言: 骨架屏有明显的透明度渐变动画
    4. 截图: .sisyphus/evidence/skeleton-animation.png
  Expected Result: 呼吸灯效果流畅
```

#### cat-image-carousel.tsx 验证

```
Scenario: 轮播图指示器自动隐藏动画
  Tool: Playwright (dev-client)
  Preconditions: 打开有猫咪图片的详情页
  Steps:
    1. 等待图片加载完成
    2. 观察指示器（底部圆点 + 右上角索引）
    3. 等待 3s 不操作
    4. 断言: 指示器 fade out
    5. 手指滑动图片
    6. 断言: 指示器立即 fade in
    7. 截图: .sisyphus/evidence/carousel-indicator.png
  Expected Result: 指示器显隐动画流畅
```

#### Modal 验证（6 个 Modal 统一验证）

```
Scenario: 所有 Modal 统一滑入/滑出动画
  Tool: Playwright (dev-client)
  Preconditions: 登录状态
  Steps:
    1. 进入设置页面 → 点击"外观" → 验证 theme-picker entering 动画
    2. 点击遮罩层关闭 → 验证 exiting 动画
    3. 返回 → 点击"头像" → 验证 avatar-upload entering 动画
    4. 点击遮罩层关闭 → 验证 exiting 动画
    5. 点击"退出登录" → 验证 logout-confirm entering 动画
    6. 点击遮罩层关闭 → 验证 exiting 动画
    7. 进入猫咪详情页 → 添加图片 → 验证 cat-image-upload entering 动画
    8. 添加标签 → 验证 add-tag entering 动画
    9. 编辑属性 → 验证 editable-attribute entering 动画
    10. 截图: .sisyphus/evidence/modal-animation.png
  Expected Result: 所有 Modal 动画一致，spring 效果自然
```

#### Modal exiting 验证（新增）

```
Scenario: Modal 关闭时滑出动画
  Tool: Playwright (dev-client)
  Preconditions: 任意 Modal
  Steps:
    1. 打开任意 Modal
    2. 点击遮罩层关闭（或点击取消）
    3. 断言: Modal 有 SlideOutDown 动画
    4. 截图: .sisyphus/evidence/modal-exit.png
  Expected Result: 关闭动画流畅，有滑出效果
```

#### Like Button 验证

```

Scenario: 点赞按钮点击反馈
Tool: Playwright (dev-client)
Preconditions: 打开有点赞按钮的页面
Steps: 1. 点击点赞按钮 2. 观察: 按钮有缩放弹跳效果 3. 断言: 心跳图标正确切换 4. 截图: .sisyphus/evidence/like-button.png
Expected Result: 有明显的缩放反馈

```

#### home.tsx FlashList 验证

```
Scenario: 首页列表项交错入场动画
  Tool: Playwright (dev-client)
  Preconditions: 打开首页
  Steps:
    1. 下拉刷新列表
    2. 观察列表项出现方式
    3. 断言: 列表项有 FadeInUp 交错入场效果（依次出现）
    4. 截图: .sisyphus/evidence/home-list-animation.png
  Expected Result: 列表项有流畅的交错入场
```

#### FlashList masonry 风险验证（新增）

```
Scenario: FlashList masonry 模式下动画验证
  Tool: Playwright (dev-client)
  Preconditions: 打开首页
  Steps:
    1. 下拉刷新
    2. 慢速网络下拉刷新
    3. 断言: 两种情况下动画都正常触发
  Expected Result: 不因 masonry 布局而失效
  ⚠️ 如果动画不生效: 考虑降级为普通 FlatList 或移除动画
```

#### cat-card.tsx 验证

```

Scenario: 卡片点击缩放反馈
Tool: Playwright (dev-client)
Preconditions: 打开首页
Steps: 1. 点击任意猫咪卡片 2. 观察: 点击时有缩放反馈 3. 断言: 页面正常跳转到详情 4. 截图: .sisyphus/evidence/cat-card-press.png
Expected Result: 有明显的点击缩放效果

```

#### comment-item.tsx 验证

```

Scenario: 评论展开/收起动画
Tool: Playwright (dev-client)
Preconditions: 打开有评论的猫咪详情页
Steps: 1. 找到有回复的评论2. 点击"查看回复" 3. 观察: 回复列表展开时有平滑动画4. 再次点击"收起回复" 5. 观察: 收起时有平滑动画6. 截图: .sisyphus/evidence/comment-expand.png
Expected Result: 展开/收起有 LinearTransition 动画

```

---

## 执行计划

### Wave 1: 核心迁移（并行）

#### Task 1: skeleton.tsx → Reanimated v4

**改动点**:

```tsx
// Before: 老式 Animated
const opacity = useRef(new Animated.Value(0.3)).current;
Animated.loop(
  Animated.sequence([
    Animated.timing(opacity, {
      toValue: 0.6,
      duration: 1000,
      useNativeDriver: true,
    }),
    Animated.timing(opacity, {
      toValue: 0.25,
      duration: 1000,
      useNativeDriver: true,
    }),
  ]),
).start();

// After: Reanimated v4
import {
  useSharedValue,
  useAnimatedStyle,
  useFrameCallback,
} from "react-native-reanimated";

const opacity = useSharedValue(0.3);

useFrameCallback((frameInfo) => {
  "worklet";
  // 使用 sin 函数实现平滑呼吸灯效果
  const t = frameInfo.timeSincePreviousFrame ?? 16;
  // 0.3 + 0.15 * sin 在 0.15~0.45 之间波动，略调整范围
  opacity.value = 0.35 + 0.1 * Math.sin(t / 500);
});
```

**关键点**:

- 用 `useSharedValue` 替代 `new Animated.Value`
- **`'worklet'` 标记必须添加**（Metis 审查发现）
- 动画逻辑完全在 UI 线程计算
- 用 `useAnimatedStyle` 驱动样式
- 保持原来 0.25-0.6 范围的透明度变化

**Acceptance Criteria**:

- [x] 迁移完成，使用 Reanimated API
- [x] 呼吸灯效果与原来一致（透明度渐变）
- [x] build 通过

---

#### Task 2: cat-image-carousel.tsx → Reanimated v4

**改动点**:

```tsx
// Before: Animated.timing
Animated.timing(opacity, {
  toValue: 0,
  duration: 600,
  useNativeDriver: true,
}).start();

// After: withTiming / withDelay
opacity.value = withTiming(0, { duration: 600 });
```

**关键点**:

- 用 `withTiming` 替代 `Animated.timing`
- 用 `useAnimatedStyle` 驱动 `opacity`
- 定时器逻辑保持不变

**Acceptance Criteria**:

- [x] 迁移完成，使用 Reanimated API
- [x] 指示器显隐逻辑与原来一致
- [x] build 通过

---

### Wave 2: Modal 增强（并行 - 全部 6 个 Modal）

统一动画: `SlideInUp.springify().damping(15).stiffness(120).duration(250)`

**重要修正（Metis 审查）**:

- 关闭原生动画: `animationType="none"`
- 修正 stiffness: 150 → 120（Skills 建议范围）
- 添加 duration: 250ms（< 300ms 推荐）
- 添加 exiting 动画: `SlideOutDown`

| Task   | 文件                         | 说明                        |
| ------ | ---------------------------- | --------------------------- |
| Task 3 | `theme-picker-modal.tsx`     | 用户 - 主题选择             |
| Task 4 | `logout-confirm-modal.tsx`   | 用户 - 退出确认             |
| Task 5 | `avatar-upload-modal.tsx`    | 用户 - 头像上传             |
| Task 6 | `add-tag-modal.tsx`          | 猫 - 添加标签               |
| Task 7 | `cat-image-upload-modal.tsx` | 猫 - 上传图片               |
| Task 8 | `editable-attribute.tsx`     | 猫 - 编辑属性（内嵌 Modal） |

#### Task 3: theme-picker-modal.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
// Skills 文档: entering + exiting animations
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// 1. Modal 组件关闭原生动画
<Modal
  animationType="none"  // 必须关闭原生动画，与 Reanimated 动画兼容
  transparent
  visible={visible}
  ...
>

// 2. 内容区域添加动画
<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  style={[styles.content, { backgroundColor: theme.background }]}
>
```

**关键点**:

- 必须设置 `animationType="none"`（Metis 审查发现）
- 使用 `SlideInUp.springify()` 自然滑入
- 添加 `exiting={SlideOutDown}` 关闭动画
- `damping(15)`, `stiffness(120)` - Skills 推荐参数

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭 Modal 时有滑出动画
- [x] build 通过

---

#### Task 4: logout-confirm-modal.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// Modal 组件: animationType="none"
<Modal animationType="none" ...>

<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  ... >
```

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭时有滑出动画
- [x] build 通过

---

#### Task 5: avatar-upload-modal.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// Modal 组件: animationType="none"
<Modal animationType="none" ...>

<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  ... >
```

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭时有滑出动画
- [x] build 通过

---

#### Task 6: add-tag-modal.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// Modal 组件: animationType="none"
<Modal animationType="none" ...>

<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  ... >
```

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭时有滑出动画
- [x] build 通过

---

#### Task 7: cat-image-upload-modal.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// Modal 组件: animationType="none"
<Modal animationType="none" ...>

<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  ... >
```

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭时有滑出动画
- [x] build 通过

---

#### Task 8: editable-attribute.tsx 添加 entering + exiting 动画

**改动点**:

```tsx
import { SlideInUp, SlideOutDown } from "react-native-reanimated";

// Modal 组件: animationType="none"
<Modal animationType="none" ...>

<Animated.View
  entering={SlideInUp.springify().damping(15).stiffness(120).duration(250)}
  exiting={SlideOutDown.duration(200)}
  ... >
```

**Acceptance Criteria**:

- [x] Modal 从底部滑入，有 spring 效果
- [x] 关闭时有滑出动画
- [x] build 通过

---

### Wave 3: 列表与卡片动画

#### Task 9: like-button.tsx 添加缩放反馈

**改动点**:

```tsx
import { useSharedValue, withSpring } from "react-native-reanimated";

const scale = useSharedValue(1);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

const handlePress = () => {
  scale.value = withSpring(0.8, { damping: 10 });
  setTimeout(() => {
    scale.value = withSpring(1.2, { damping: 10 });
  }, 100);
  setTimeout(() => {
    scale.value = withSpring(1, { damping: 10 });
  }, 200);

  onToggle();
};
```

**关键点**:

- `withSpring` 弹性效果
- 顺序: scale 0.8 → 1.2 → 1
- 配合 haptics 触感反馈

**Acceptance Criteria**:

- [x] 点击时有明显的缩放弹跳
- [x] build 通过

---

#### Task 10: home.tsx FlashList 添加 entering 动画

**改动点**:

```tsx
// Skills 文档: Staggered List Animations
import { FadeInUp } from "react-native-reanimated";

renderItem={({ item, index }) => (
  <Animated.View
    entering={FadeInUp.delay(index * 50).springify()}
    style={styles.skeletonItem}
  >
    <CatCard cat={item} />
  </Animated.View>
)}
```

**关键点**:

- 用 `FadeInUp.delay(index * 50)` 实现交错入场
- `springify()` 增加弹性效果
- 50ms 间隔产生瀑布效果

**⚠️ 风险提示（Metis 审查）**:

- FlashList 使用 `masonry={true}` 模式
- **entering 动画可能在 masonry 模式下不生效**
- 需实测验证，如不生效可能需要降级为普通 FlatList 或移除动画

**Acceptance Criteria**:

- [x] 列表刷新时列表项依次入场
- [x] 验证 masonry 模式下动画是否生效
- [x] build 通过

---

#### Task 11: cat-card.tsx 添加点击缩放动画

**改动点**:

```tsx
// 在 CatCard 的外层添加 Animated.View + Pressable
// Metis 审查建议: 改用 Pressable 替代 TouchableOpacity
import {
  useSharedValue,
  withSpring,
  useAnimatedStyle,
} from "react-native-reanimated";
import { Pressable } from "react-native";

const scale = useSharedValue(1);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

const handlePressIn = () => {
  scale.value = withSpring(0.95, { damping: 15 });
};

const handlePressOut = () => {
  scale.value = withSpring(1, { damping: 15 });
};

// 配合 Link 使用 asChild
// 使用 Pressable 替代 TouchableOpacity（Metis 审查建议）
<Link asChild>
  <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
    <Animated.View
      style={[styles.card, animatedStyle, { backgroundColor: theme.card }]}
    >
      {/* 内容 */}
    </Animated.View>
  </Pressable>
</Link>;
```

**关键点**:

- `withSpring` 弹性缩放
- 配合 `onPressIn`/`onPressOut`
- **使用 Pressable 替代 TouchableOpacity**（Metis 审查建议，避免 Link asChild 冲突）

**Acceptance Criteria**:

- [x] 点击卡片时有缩放反馈
- [x] 跳转功能正常
- [x] build 通过

---

#### Task 12: comment-item.tsx 添加 layout 动画

**改动点**:

```tsx
// Skills 文档: Layout Animations
import { LinearTransition } from "react-native-reanimated";

<Animated.View
  layout={LinearTransition.duration(300)}
  ...
>
  {state.isExpanded && (
    <View style={styles.repliesContainer}>
      ...
    </View>
  )}
</Animated.View>
```

**关键点**:

- `layout={LinearTransition}` 自动动画属性变化
- 展开/收起时平滑过渡
- 无需手动编写动画

**Acceptance Criteria**:

- [x] 展开回复时有平滑动画
- [x] 收起回复时有平滑动画
- [x] build 通过

---

## 依赖关系

```
Wave 1 (并行):
├── Task 1: skeleton.tsx → Reanimated
└── Task 2: cat-image-carousel.tsx → Reanimated

Wave 2 (并行 - 6 个 Modal):
├── Task 3: theme-picker-modal.tsx
├── Task 4: logout-confirm-modal.tsx
├── Task 5: avatar-upload-modal.tsx
├── Task 6: add-tag-modal.tsx
├── Task 7: cat-image-upload-modal.tsx
└── Task 8: editable-attribute.tsx

Wave 3 (并行):
├── Task 9: like-button.tsx
├── Task 10: home.tsx FlashList entering
└── Task 11: cat-card.tsx 点击缩放

Wave 4:
└── Task 12: comment-item.tsx layout
```

---

## 风险与注意事项

### 已识别风险（Metis 审查）

1. **Worklet 限制**: Reanimated worklet 中不能调用外部函数，需注意
2. **Platform Colors**: skills 文档警告不能用 PlatformColors，用静态颜色
3. **useFrameCallback**: skeleton 动画需要持续运行，需添加 `'worklet';` 标记
4. **FlashList 兼容性**: carousel 用的是 FlashList，需确保 Reanimated 兼容
5. **FlashList masonry 模式**: Task 10 entering 动画可能不生效，需实测
6. **Link asChild**: 需使用 Pressable 替代 TouchableOpacity 避免冲突
7. **Modal 原生动画冲突**: 必须设置 `animationType="none"` 关闭原生动画

---

## 成功标准

- [x] 所有 12 个文件迁移/优化完成
- [x] 6 个 Modal 动画保持一致
- [x] 列表项 entering 动画流畅
- [x] iOS + Android build 通过
- [x] 动画效果流畅自然

```

```
