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
}: MenuItemProps) => {
  const colorScheme = useColorScheme();
  const colors =
    colorScheme === "dark" ? MENU_ITEM_THEME.dark : PROFILE_THEME.light;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        styles.menuItem,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          borderBottomWidth: isLast ? 0 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.menuLeft}>
        <Ionicons
          color={destructive ? colors.logout : colors.iconDefault}
          name={icon}
          size={22}
        />
        <Text
          style={[
            styles.menuText,
            { color: destructive ? colors.logout : colors.title },
          ]}
        >
          {title}
        </Text>
      </View>
      <Ionicons
        color={colors.subtitle + "50"} // 使用主色透明度处理
        name="chevron-forward"
        size={18}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  menuItem: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  menuLeft: {
    alignItems: "center",
    flexDirection: "row",
  },
  menuText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 14,
  },
});

export { MenuItem };
