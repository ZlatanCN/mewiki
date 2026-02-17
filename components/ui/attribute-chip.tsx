import { Ionicons } from "@expo/vector-icons";
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from "react-native";
import { selectionAsync } from "expo-haptics";
import { KeyboardController } from "react-native-keyboard-controller";
import {
  AttributeField,
  CAT_ATTRIBUTES_CONFIG,
} from "@/constants/cat-attributes";
import { EDITABLE_ATTRIBUTE_THEME } from "@/constants/theme";

type AttributeChipProps = {
  field: AttributeField;
  value: any;
  onPress: () => void;
};

const AttributeChip = ({ field, value, onPress }: AttributeChipProps) => {
  const colorScheme = useColorScheme();

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[value];

  return (
    <TouchableOpacity
      activeOpacity={0.6}
      style={[
        styles.chip,
        {
          backgroundColor:
            colors[`${displayInfo.colorKey}Bg` as keyof typeof colors] ||
            colors.neutralBg,
        },
      ]}
      onPress={async () => {
        await selectionAsync();
        await KeyboardController.dismiss();
        onPress();
      }}
    >
      <Ionicons
        color={
          colors[`${displayInfo.colorKey}Text` as keyof typeof colors] ||
          colors.text
        }
        name={displayInfo.icon}
        size={14}
      />
      <Text
        style={[
          styles.chipText,
          {
            color:
              colors[`${displayInfo.colorKey}Text` as keyof typeof colors] ||
              colors.text,
          },
        ]}
      >
        {displayInfo.label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    borderRadius: 10,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
});

export { AttributeChip };
