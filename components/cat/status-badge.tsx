import { View, StyleSheet, Text, useColorScheme } from "react-native";
import { CatStatus } from "@/types/cat";
import { STATUS_BADGE_THEME } from "@/constants/theme";

const STATUS_LABELS: Record<CatStatus, string> = {
  campus: "在校",
  reserved: "已预约",
  graduated: "已毕业",
  deceased: "已离世",
} as const;

type BadgeSize = "small" | "large";

type StatusBadgeProps = {
  status: CatStatus;
  size?: BadgeSize;
};

const StatusBadge = ({ status, size = "small" }: StatusBadgeProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? STATUS_BADGE_THEME.dark : STATUS_BADGE_THEME.light;

  return (
    <View
      style={[
        styles.badge,
        size === "small" ? styles.small : styles.large,
        { backgroundColor: theme[status].background },
      ]}
    >
      <Text
        style={[
          styles.label,
          size === "small" ? styles.smallLabel : styles.largeLabel,
          { color: theme[status].text },
        ]}
      >
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
  },
  small: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    lineHeight: 16,
  },
  large: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  label: {
    fontWeight: "600",
  },
  smallLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  largeLabel: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export { StatusBadge };
