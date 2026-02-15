import { FlashList } from "@shopify/flash-list";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { AuditLogItem } from "./audit-log-item";
import { CAT_AUDIT_SECTION_THEME } from "@/constants/theme";
import { useCatAuditLogs } from "@/hooks/cat/use-cat-audit-logs";

type CatAuditSectionProps = {
  catId: string;
};

const CatAuditSection = ({ catId }: CatAuditSectionProps) => {
  const colorScheme = useColorScheme();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useCatAuditLogs(catId);

  const theme =
    colorScheme === "dark"
      ? CAT_AUDIT_SECTION_THEME.dark
      : CAT_AUDIT_SECTION_THEME.light;
  const auditLogs = data?.pages.flat() ?? [];

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.title }]}>
            足迹
          </Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={theme.loading} size="small" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.title }]}>
          足迹 ({auditLogs.length})
        </Text>
      </View>

      <FlashList
        data={auditLogs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.emptyText }]}>
              暂无足迹记录
            </Text>
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator size="small" style={styles.footerLoader} />
          ) : null
        }
        renderItem={({ item, index }) => (
          <AuditLogItem
            isFirst={index === 0}
            isLast={index === auditLogs.length - 1}
            log={item}
          />
        )}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 200,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
  },
  footerLoader: {
    marginVertical: 12,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  sectionHeader: {
    paddingBottom: 8,

    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export { CatAuditSection };
export type { CatAuditSectionProps };
