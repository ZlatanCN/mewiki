import { View, StyleSheet, Text, useColorScheme } from "react-native";
import { CatStatus } from "@/types/cat";
import { STATUS_BADGE_THEME } from "@/constants/theme";

const STATUS_LABELS: Record<CatStatus, string> = {
  campus: "在校",
  reserved: "已预约",
  graduated: "已毕业",
  deceased: "已离世",
} as const;

type StatusBadgeProps = {
  status: CatStatus;
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? STATUS_BADGE_THEME.dark : STATUS_BADGE_THEME.light;

  return (
    <View style={[styles.badge, { backgroundColor: theme[status] }]}>
      <Text style={styles.label}>{STATUS_LABELS[status]}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  label: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});

export { StatusBadge };
