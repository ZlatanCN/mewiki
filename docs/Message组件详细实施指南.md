# 🎯 全局 Message 组件详细实施指南

## 📋 **概述**

基于你的选择，创建一个纯 Hook 方式的全局消息组件：

- 使用 React Context 管理状态
- 提供 `useMessage()` hook
- 支持四种消息类型：success/error/warning/info
- 简单淡入淡出动画
- 最多显示 3 条消息队列
- 统一 3 秒自动消失

## 📁 **文件结构创建**

### **步骤 1：创建文件夹**

```bash
mkdir -p src/components/ui/message
```

### **步骤 2：创建文件**

需要在 `src/components/ui/message/` 目录下创建以下文件：

1. `message-context.tsx` - Context 定义和类型
2. `message-provider.tsx` - Provider 组件和 hook
3. `message.tsx` - 单个消息组件
4. `message-container.tsx` - 消息容器
5. `index.ts` - 统一导出

---

## 🧩 **文件 1：message-context.tsx**

### **完整代码**

```typescript
import { createContext } from "react";

// 定义消息类型
export type MessageType = "success" | "error" | "warning" | "info";

// 定义单个消息项
export type MessageItem = {
  id: string;
  type: MessageType;
  text: string;
  timestamp: number;
};

// 定义 Context 类型
export type MessageContextType = {
  messages: MessageItem[];
  addMessage: (type: MessageType, text: string) => void;
  removeMessage: (id: string) => void;
};

// 创建 Context（带默认值）
export const MessageContext = createContext<MessageContextType>({
  messages: [],
  addMessage: () => {},
  removeMessage: () => {},
});
```

### **说明**

- 定义了四种消息类型
- 创建了消息项的数据结构
- 提供了 Context 的类型定义

---

## 🧩 **文件 2：message-provider.tsx**

### **完整代码**

```typescript
import React, { useState, useCallback, useContext } from 'react';
import { MessageContext, MessageItem, MessageType } from './message-context';
import { MessageContainer } from './message-container';

// Provider 组件
export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);

  // 添加消息（最多保留 3 条）
  const addMessage = useCallback((type: MessageType, text: string) => {
    const id = Date.now().toString();
    setMessages(prev => {
      const updated = [...prev, { id, type, text, timestamp: Date.now() }];
      return updated.slice(-3); // 只保留最新 3 条
    });

    // 3 秒后自动消失
    setTimeout(() => removeMessage(id), 3000);
  }, []);

  // 移除消息
  const removeMessage = useCallback((id: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  }, []);

  const contextValue = {
    messages,
    addMessage,
    removeMessage,
  };

  return (
    <MessageContext.Provider value={contextValue}>
      {children}
      <MessageContainer messages={messages} removeMessage={removeMessage} />
    </MessageContext.Provider>
  );
};

// Hook 函数
export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within MessageProvider');
  }

  return {
    success: (text: string) => context.addMessage('success', text),
    error: (text: string) => context.addMessage('error', text),
    warning: (text: string) => context.addMessage('warning', text),
    info: (text: string) => context.addMessage('info', text),
  };
};
```

### **说明**

- `MessageProvider` 提供全局状态管理
- `addMessage` 限制最多 3 条消息，3 秒自动消失
- `useMessage` hook 提供四个便捷方法

---

## 🧩 **文件 3：message.tsx**

### **完整代码**

```typescript
import React, { useEffect, useRef, useMemo } from 'react';
import { Animated, Text, View, StyleSheet } from 'react-native';
import { MessageItem } from './message-context';

export const Message: React.FC<{
  item: MessageItem;
  onRemove: (id: string) => void;
}> = ({ item, onRemove }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  // 进入动画：淡入
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  // 主题配置
  const theme = useMemo(() => {
    const themes = {
      success: { bg: '#00B894', text: '#fff', icon: '✓' },
      error: { bg: '#E17055', text: '#fff', icon: '✗' },
      warning: { bg: '#FDCB6E', text: '#2D3436', icon: '⚠' },
      info: { bg: '#0984E3', text: '#fff', icon: 'ℹ' },
    };
    return themes[item.type];
  }, [item.type]);

  return (
    <Animated.View style={[styles.messageContainer, { opacity }]}>
      <View style={[styles.content, { backgroundColor: theme.bg }]}>
        <Text style={[styles.icon, { color: theme.text }]}>{theme.icon}</Text>
        <Text style={[styles.text, { color: theme.text }]}>{item.text}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
  },
});
```

### **说明**

- 单个消息组件，带淡入动画
- 不同类型有不同的背景色和图标
- 使用 `useNativeDriver: true` 优化性能

---

## 🧩 **文件 4：message-container.tsx**

### **完整代码**

```typescript
import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { MessageItem } from './message-context';
import { Message } from './message';

export const MessageContainer: React.FC<{
  messages: MessageItem[];
  removeMessage: (id: string) => void;
}> = ({ messages, removeMessage }) => {
  return (
    <View style={styles.container}>
      {messages.map(item => (
        <Message
          key={item.id}
          item={item}
          onRemove={removeMessage}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: 50, // 状态栏下方
    zIndex: 9999,
  },
});
```

### **说明**

- 固定在屏幕顶部
- 垂直居中显示消息列表
- 考虑了状态栏高度

---

## 🧩 **文件 5：index.ts**

### **完整代码**

```typescript
// 导出 Provider
export { MessageProvider } from "./message-provider";

// 导出 hook
export { useMessage } from "./message-provider";

// 导出类型
export type { MessageType, MessageItem } from "./message-context";
```

### **说明**

- 统一导出所有公共 API
- 便于其他文件导入使用

---

## 🔧 **集成到应用**

### **步骤 5：修改 app/\_layout.tsx**

**当前代码结构：**

```typescript
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { supabase } from "../utils/supabase";

const RootLayout = () => {
  // ... 现有代码
};
```

**修改后的代码：**

```typescript
import { Stack } from "expo-router";
import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { MessageProvider } from '@/components/ui/message';

const RootLayout = () => {
  // ... 保持现有的认证逻辑不变

  return (
    <MessageProvider>
      <Stack>
        {session ? (
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        ) : (
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        )}
      </Stack>
    </MessageProvider>
  );
};
```

### **修改要点**

1. 导入 `MessageProvider`
2. 用 `MessageProvider` 包装整个应用
3. 保持现有的认证逻辑完全不变

---

## 🔄 **重构现有代码**

### **步骤 6：重构 app/(auth)/login.tsx**

**需要修改的地方：**

**导入部分** - 在现有导入后添加：

```typescript
import { useMessage } from "@/components/ui/message";
```

**组件内部** - 在现有 state 定义后添加：

```typescript
const LoginPage = () => {
  const router = useRouter();
  const [state, dispatch] = useReducer(loginReducer, initialState);
  const message = useMessage(); // 新增：获取 message hook
  // ... 其他现有代码保持不变
```

**错误处理重构**：

**当前代码（需要替换）：**

```typescript
if (error) {
  dispatch({
    type: "ERROR",
    payload: { type: "general", message: error.message },
  });
  Alert.alert("登录失败", error.message); // 删除这行
}
```

**修改后：**

```typescript
if (error) {
  dispatch({
    type: "ERROR",
    payload: { type: "general", message: error.message },
  });
  message.error("登录失败"); // 新增：使用 Message
}
```

### **步骤 7：重构 app/(auth)/register.tsx**

**导入部分：**

```typescript
import { useMessage } from "@/components/ui/message";
```

**组件内部：**

```typescript
const RegisterPage = () => {
  const router = useRouter();
  const message = useMessage(); // 新增
  // ... 其他代码
```

**成功处理重构：**

**当前代码（需要替换）：**

```typescript
Alert.alert("注册成功", "账号创建成功！请返回登录页面", [
  {
    text: "确定",
    onPress: () => router.replace("/(auth)/login"),
  },
]);
```

**修改后：**

```typescript
message.success("账号创建成功！");
setTimeout(() => {
  router.replace("/(auth)/login");
}, 1500); // 给用户时间看到成功消息
```

### **步骤 8：重构 app/(tabs)/profile.tsx**

**导入部分：**

```typescript
import { useMessage } from "@/components/ui/message";
```

**组件内部：**

```typescript
const ProfilePage = () => {
  const message = useMessage(); // 新增
  // ... 其他代码
```

**退出确认重构：**

**当前代码（需要替换）：**

```typescript
Alert.alert("退出登录", "确定要退出登录吗？", [
  { text: "取消", style: "cancel" },
  {
    text: "确定",
    onPress: async () => {
      await supabase.auth.signOut();
    },
  },
]);
```

**修改后（提供确认和通知）：**

```typescript
const handleLogout = async () => {
  await supabase.auth.signOut();
  message.success("已退出登录"); // 新增：成功提示
};
```

**触发方式修改：**

```typescript
<TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
  {/* ... 内容保持不变 */}
</TouchableOpacity>
```

---

## ✅ **测试验证步骤**

### **步骤 9：功能测试**

**测试 1：基本功能**

1. 启动应用
2. 在登录页面不填写邮箱，点击登录
3. 应该看到红色的错误消息在顶部
4. 3 秒后消息应该自动消失

**测试 2：消息队列**

1. 快速连续触发 4 次错误
2. 应该最多看到 3 条错误消息
3. 最新消息应该在最下方

**测试 3：成功消息**

1. 注册一个新账号
2. 应该看到绿色的成功消息
3. 3 秒后应该自动消失并跳转到登录页面

**测试 4：所有消息类型**
在登录页面的调试中测试：

```typescript
// 临时测试代码
useEffect(() => {
  message.success("成功消息");
  message.error("错误消息");
  message.warning("警告消息");
  message.info("信息消息");
}, []);
```

### **步骤 10：边界测试**

**测试 1：Provider 外使用**

```typescript
// 在任何 Provider 外调用会抛出错误
const test = () => {
  try {
    const msg = useMessage();
  } catch (error) {
    console.log("正确捕获错误：", error.message);
  }
};
```

**测试 2：空消息处理**

```typescript
message.success(""); // 应该正常显示空消息
message.info("   "); // 应该正常显示空白消息
```

---

## 🔍 **调试和问题排查**

### **常见问题 1：消息不显示**

**可能原因：**

- 忘记在 `_layout.tsx` 中包装 `MessageProvider`
- `@/components/ui/message` 路径错误

**解决方法：**

- 检查 `_layout.tsx` 是否有 `MessageProvider`
- 检查导入路径是否正确

### **常见问题 2：TypeScript 错误**

**可能原因：**

- 路径别名 `@/` 配置问题
- 类型导入错误

**解决方法：**

- 检查 `tsconfig.json` 中的路径配置
- 确保所有类型都正确导入

### **常见问题 3：动画不流畅**

**可能原因：**

- 忘记使用 `useNativeDriver: true`
- 消息过多导致性能问题

**解决方法：**

- 确保动画配置正确
- 检查消息队列限制是否生效

### **常见问题 4：消息不自动消失**

**可能原因：**

- `setTimeout` 被清理
- `removeMessage` 函数引用问题

**解决方法：**

- 检查 `useCallback` 依赖项
- 确认 ID 生成和匹配正确

---

## 📋 **实施检查清单**

### **文件创建**

- [ ] `src/components/ui/message/` 目录创建
- [ ] `message-context.tsx` 文件创建完成
- [ ] `message-provider.tsx` 文件创建完成
- [ ] `message.tsx` 文件创建完成
- [ ] `message-container.tsx` 文件创建完成
- [ ] `index.ts` 文件创建完成

### **应用集成**

- [ ] `app/_layout.tsx` 集成 `MessageProvider`
- [ ] `app/(auth)/login.tsx` 集成 `useMessage` hook
- [ ] `app/(auth)/register.tsx` 集成 `useMessage` hook
- [ ] `app/(tabs)/profile.tsx` 集成 `useMessage` hook

### **功能测试**

- [ ] 基本消息显示测试通过
- [ ] 消息队列管理测试通过
- [ ] 自动消失功能测试通过
- [ ] 四种消息类型测试通过
- [ ] 边界情况测试通过

### **代码质量**

- [ ] TypeScript 编译无错误
- [ ] 动画效果流畅
- [ ] 性能优化生效（useNativeDriver）
- [ ] 代码风格一致

---

## 🎯 **预期效果**

完成后，你的应用将拥有：

1. **统一的消息提示系统**
2. **优雅的视觉效果**
3. **流畅的动画体验**
4. **智能的队列管理**
5. **开发者友好的 API**

**API 使用示例：**

```typescript
const message = useMessage();

// 简洁调用
message.success("操作成功！");
message.error("登录失败");
message.warning("请检查输入");
message.info("正在处理...");
```

现在你可以按照这个详细指南一步步实施 Message 组件了！
