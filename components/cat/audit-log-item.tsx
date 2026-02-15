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
  const actionColorKey =
    `dot${actionConfig?.colorKey?.charAt(0).toUpperCase()}${actionConfig?.colorKey?.slice(1)}` as keyof typeof theme;
  const actionColor = theme[actionColorKey] || theme.dot;
  const actionIcon = actionConfig?.icon || "ellipse";

  return (
    <View style={styles.container}>
      <View style={styles.timeline}>
        {!isFirst && (
          <View style={[styles.line, { backgroundColor: theme.line }]} />
        )}
        <View
          style={[styles.dotContainer, { backgroundColor: `${actionColor}20` }]}
        >
          <Ionicons color={actionColor} name={actionIcon} size={14} />
        </View>
        {!isLast && (
          <View style={[styles.line, { backgroundColor: theme.line }]} />
        )}
      </View>

      <View style={[styles.content, { backgroundColor: theme.card }]}>
        <View style={styles.userRow}>
          {log.user_avatar ? (
            <Image
              source={log.user_avatar}
              style={styles.avatar}
              transition={300}
            />
          ) : (
            <Ionicons
              color={theme.icon}
              name="paw"
              size={28}
              style={styles.avatar}
            />
          )}
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: theme.title }]}>
              {log.user_name ?? "匿名用户"}
            </Text>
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
  avatar: {
    borderRadius: 14,
    height: 28,
    width: 28,
  },
  container: {
    flexDirection: "row",
    paddingHorizontal: 16,
  },
  content: {
    borderRadius: 12,
    flex: 1,
    marginBottom: 12,
    marginLeft: 12,
    padding: 12,
  },
  dotContainer: {
    alignItems: "center",
    borderRadius: 12,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  line: {
    flex: 1,
    width: 1,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    marginTop: 2,
  },
  timeline: {
    alignItems: "center",
    width: 32,
  },
  userInfo: {
    flex: 1,
    marginLeft: 8,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
  },
  userRow: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 8,
  },
});

export { AuditLogItem };
