import { View, StyleSheet } from "react-native";
import { Skeleton } from "../ui";

const AuditLogsSkeleton = () => {
  return (
    <View style={styles.wrapper}>
      {[0, 1, 2].map((index) => {
        const isFirst = index === 0;
        const isLast = index === 2; // 默认展示 3 条

        return (
          <View key={index} style={styles.container}>
            {/* 左侧时间轴骨架 */}
            <View
              style={[
                styles.timeline,
                isFirst
                  ? { justifyContent: "flex-start" }
                  : isLast
                    ? { justifyContent: "flex-end" }
                    : { justifyContent: "center" },
              ]}
            >
              {!isFirst && <View style={[styles.line]} />}

              <View
                style={[
                  styles.dotPlaceholder,
                  {
                    marginTop: isFirst ? 12 : 4,
                    marginBottom: isLast ? 24 : 4,
                  },
                ]}
              >
                <Skeleton borderRadius={10} height={20} width={20} />
              </View>

              {!isLast && <View style={[styles.line]} />}
            </View>

            {/* 右侧内容卡片骨架 */}
            <View style={[styles.content]}>
              <View style={styles.userRow}>
                {/* 头像骨架 */}
                <Skeleton borderRadius={10} height={32} width={32} />

                <View style={styles.userInfo}>
                  <View style={styles.nameRow}>
                    {/* 用户名骨架 */}
                    <Skeleton borderRadius={4} height={14} width="40%" />
                    {/* 标签骨架 */}
                    <Skeleton borderRadius={6} height={18} width={40} />
                  </View>
                  {/* 时间骨架 */}
                  <Skeleton
                    borderRadius={4}
                    height={10}
                    style={{ marginTop: 6 }}
                    width="25%"
                  />
                </View>
              </View>

              {/* 摘要文字骨架 - 模拟两行文字 */}
              <Skeleton
                borderRadius={4}
                height={14}
                style={{ marginTop: 4 }}
                width="90%"
              />
              <Skeleton
                borderRadius={4}
                height={14}
                style={{ marginTop: 8 }}
                width="60%"
              />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 16,
  },
  content: {
    borderRadius: 16,
    flex: 1,
    marginBottom: 16,
    marginLeft: 12,
    padding: 14,
  },
  dotPlaceholder: {
    zIndex: 2,
  },
  line: {
    flex: 1,
    width: 2,
  },
  nameRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeline: {
    alignItems: "center",
    width: 24,
  },
  userInfo: {
    flex: 1,
    marginLeft: 10,
  },
  userRow: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 10,
  },
  wrapper: {
    paddingTop: 12,
  },
});

export { AuditLogsSkeleton };
