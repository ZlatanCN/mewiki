import React from "react";
import { View, StyleSheet } from "react-native";
import { Skeleton } from "../ui/skeleton";

const CatCardSkeleton = () => {
  // 模拟瀑布流的随机高度 (UX 细节：减少布局跳动感)
  const randomHeight = Math.floor(Math.random() * 40) + 160;

  return (
    <View style={styles.card}>
      {/* 图片占位 */}
      <Skeleton borderRadius={16} height={randomHeight} width="100%" />

      {/* 文字区域占位 */}
      <View style={styles.info}>
        {/* 名字标题 */}
        <Skeleton
          borderRadius={4}
          height={20}
          style={{ marginBottom: 8 }}
          width="60%"
        />

        {/* 地点/描述 */}
        <View style={styles.row}>
          <Skeleton borderRadius={4} height={14} width="30%" />
          <View style={{ width: 8 }} />
          <Skeleton borderRadius={4} height={14} width="20%" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "transparent",
    borderRadius: 16,
    flex: 1,
    margin: 4,
  },
  info: {
    paddingVertical: 12,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
});

export { CatCardSkeleton };
