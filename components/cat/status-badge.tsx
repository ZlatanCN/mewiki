import { View, StyleSheet, Text } from "react-native";
import { CatStatus } from "@/types/cat";

type StatusBadgeProps = {
  status: CatStatus;
};

const STATUS_CONFIG: Record<CatStatus, { label: string; color: string }> = {
  campus: { label: "在校", color: "#22C55E" },
  reserved: { label: "已预约", color: "#EAB308" },
  graduated: { label: "已毕业", color: "#F59E0B" },
  deceased: { label: "已离世", color: "#6B7280" },
} as const;

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = STATUS_CONFIG[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.color }]}>
      <Text style={styles.label}>{config.label}</Text>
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
    fontSize: 10,
    fontWeight: "600",
  },
});

export { StatusBadge };
