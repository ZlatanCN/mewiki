# Animation Optimization Learnings

## Wave 1: Core Migration ✅

### Task 1: skeleton.tsx

- Reanimated v4 migration: useSharedValue + useFrameCallback
- Key: `'worklet';` directive required in callback
- Animation: triangular wave 0.25 ↔ 0.6 using Math.abs

### Task 2: cat-image-carousel.tsx

- Reanimated v4 migration: useSharedValue + withTiming
- Key: useAnimatedStyle for opacity driver
- Preserved: 3000ms hide delay, scroll-triggered fade in

## Wave 2: Modal Enhancements ✅

- Unified animation: SlideInUp.springify().damping(15).stiffness(120).duration(250)
- Must set animationType="none" to avoid conflict with native Modal animation
- Add exiting: SlideOutDown.duration(200)
- 6 Modal files completed

## Wave 3: List & Card Animations ✅

### Task 9: like-button.tsx (最终方案)

- Use onPressIn + onPressOut instead of onPress
- onPressIn: scale → 0.8 (visual feedback on press)
- onPressOut: scale → 1 + haptics + onToggle (action on release)
- Better UX: visual feedback on press, action on release

### Task 10: home.tsx FlashList

- FadeInUp.delay(index \* 50).springify()
- ⚠️ Note: FlashList masonry mode may not fully support entering animations

### Task 11: cat-card.tsx

- Pressable + Animated.View for scale animation
- withSpring(0.95) on pressIn, withSpring(1) on pressOut
- Replaced TouchableOpacity with Pressable for Link asChild compatibility

### Task 12: comment-item.tsx

- LinearTransition.duration(300) for expand/collapse animation

## Key Learnings

1. Always add `'worklet';` directive in Reanimated callbacks
2. Set Modal animationType="none" when using Reanimated animations
3. Use Pressable instead of TouchableOpacity with Link asChild
4. Keep animations under 300ms for responsive feel
5. Use spring animations for natural movement
