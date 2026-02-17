import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import { Image } from "expo-image";
import { useColorScheme, View, Text, StyleSheet } from "react-native";
import type { AuditLog } from "@/types/audit";

import { AUDIT_LOG_ITEM_THEME } from "@/constants/theme";
import { AUDIT_CONFIG } from "@/constants/audit-log";
import { formatAuditSummary } from "@/lib/audit-formatter";

type AuditLogItemProps = {
  log: AuditLog;
  isFirst?: boolean;
  isLast?: boolean;
};

const AuditLogItem = ({
  log,
  isFirst = false,
  isLast = false,
}: AuditLogItemProps) => {
  const colorScheme = useColorScheme();
  const theme =
    colorScheme === "dark"
      ? AUDIT_LOG_ITEM_THEME.dark
      : AUDIT_LOG_ITEM_THEME.light;

  const actionConfig = AUDIT_CONFIG.action.mapping[log.action];
  const actionColor = actionConfig?.colorKey
    ? theme[
        `dot${actionConfig.colorKey.charAt(0).toUpperCase()}${actionConfig.colorKey.slice(1)}` as
          | "dotCreate"
          | "dotUpdate"
          | "dotDelete"
      ]
    : theme.dot;

  return (
    <View style={styles.container}>
      {/* 左侧时间轴区域 - 动态调整布局方式 */}
      <View
        style={[
          styles.timeline,
          // 关键：通过 justifyContent 改变点的位置
          isFirst
            ? { justifyContent: "flex-start" }
            : isLast
              ? { justifyContent: "flex-end" }
              : { justifyContent: "center" },
        ]}
      >
        {/* 上半段线条：第一项时不渲染 */}
        {!isFirst && (
          <View style={[styles.line, { backgroundColor: theme.line }]} />
        )}

        {/* 核心足迹点 */}
        <View
          style={[
            styles.dotContainer,
            {
              backgroundColor: `${actionColor || theme.dot}15`,
              borderColor: `${actionColor || theme.dot}30`,
              borderWidth: 1,
              // 第一项和最后一项增加一点边距，避免紧贴边缘
              marginTop: isFirst ? 12 : 4,
              marginBottom: isLast ? 24 : 4,
            },
          ]}
        >
          <Ionicons
            color={actionColor || theme.dot}
            name={actionConfig?.icon || "ellipse"}
            size={12}
          />
        </View>

        {/* 下半段线条：最后一项时不渲染 */}
        {!isLast && (
          <View style={[styles.line, { backgroundColor: theme.line }]} />
        )}
      </View>

      {/* 右侧内容卡片 */}
      <View style={[styles.content, { backgroundColor: theme.card }]}>
        <View style={styles.userRow}>
          {log.user_avatar ? (
            <Image
              source={log.user_avatar}
              style={styles.avatar}
              transition={200}
            />
          ) : (
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: theme.line },
              ]}
            >
              <Ionicons color={theme.icon} name="paw" size={16} />
            </View>
          )}

          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text
                numberOfLines={1}
                style={[styles.userName, { color: theme.title }]}
              >
                {log.user_name ?? "匿名用户"}
              </Text>
              <View
                style={[
                  styles.actionTag,
                  { backgroundColor: `${actionColor}10` },
                ]}
              >
                <Text style={[styles.actionTagText, { color: actionColor }]}>
                  {actionConfig?.label || "记录"}
                </Text>
              </View>
            </View>
            <Text style={[styles.time, { color: theme.time }]}>
              {formatDistanceToNow(new Date(log.created_at), {
                addSuffix: true,
                locale: zhCN,
              })}
            </Text>
          </View>
        </View>

        <Text style={[styles.summary, { color: theme.subtitle }]}>
          {formatAuditSummary(log)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionTag: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  actionTagText: { fontSize: 10, fontWeight: "bold" },
  avatar: { borderRadius: 10, height: 32, width: 32 },
  avatarPlaceholder: {
    alignItems: "center",
    borderRadius: 10,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  container: {
    flexDirection: "row",
  },
  content: {
    borderRadius: 16,
    flex: 1,
    marginBottom: 16,
    marginLeft: 12,
    padding: 14,
  },
  dotContainer: {
    alignItems: "center",
    borderRadius: 10,
    height: 20,
    justifyContent: "center",
    width: 20,
    zIndex: 2,
  },
  line: {
    flex: 1,
    width: 2, // 让线条自动填充剩余空间
  },
  nameRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summary: { fontSize: 14, lineHeight: 20, opacity: 0.9 },
  time: { fontSize: 11, marginTop: 1 },
  timeline: {
    alignItems: "center",
    width: 24,
    // 这里很关键，如果不设置 flex: 1 的 line，就需要通过容器控制排布
  },
  userInfo: { flex: 1, marginLeft: 10 },
  userName: { fontSize: 14, fontWeight: "700" },
  userRow: { alignItems: "center", flexDirection: "row", marginBottom: 10 },
});

export { AuditLogItem };
