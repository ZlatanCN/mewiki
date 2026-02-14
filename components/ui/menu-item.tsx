import { Ionicons } from "@expo/vector-icons";
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  useColorScheme,
} from "react-native";
import { MENU_ITEM_THEME, PROFILE_THEME } from "@/constants/theme";

type MenuItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  isLast?: boolean;
  destructive?: boolean;
  onPress: () => void;
};

const MenuItem = ({
  icon,
  destructive = false,
  isLast = false,
  onPress,
  title,
  subtitle,
}: MenuItemProps) => {
  const colorScheme = useColorScheme();

  const colors =
    colorScheme === "dark" ? MENU_ITEM_THEME.dark : PROFILE_THEME.light;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.leftSection}>
        <View style={styles.iconWrapper}>
          <Ionicons
            color={destructive ? colors.logout : colors.iconDefault}
            name={icon}
            size={20}
          />
        </View>

        <View>
          <Text
            style={[
              styles.title,
              { color: destructive ? colors.logout : colors.title },
            ]}
          >
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.subtitle }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      <Ionicons
        color={colors.subtitle + "50"}
        name="chevron-forward"
        size={18}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 20,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: 28,
  },
  leftSection: {
    alignItems: "center",
    flexDirection: "row",
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "400",
    marginLeft: 16,
    marginTop: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
    marginLeft: 16,
  },
});

export { MenuItem };
