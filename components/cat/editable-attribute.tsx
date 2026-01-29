import {
  useColorScheme,
  StyleSheet,
  Modal,
  Pressable,
  View,
  TouchableOpacity,
  Text,
  Keyboard,
} from "react-native";
import { useState } from "react";
import {
  notificationAsync,
  NotificationFeedbackType,
  selectionAsync,
} from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import {
  AttributeField,
  CAT_ATTRIBUTES_CONFIG,
} from "@/constants/cat-attributes";
import { EDITABLE_ATTRIBUTE_THEME } from "@/constants/theme";

type EditableAttributeProps = {
  field: AttributeField;
  value: any;
  onUpdate: (payload: object) => void;
};

const EditableAttribute = ({
  field,
  value,
  onUpdate,
}: EditableAttributeProps) => {
  const colorScheme = useColorScheme();
  const [state, setState] = useState({ modalVisible: false });

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[String(value)];
  const bg = colors[`${displayInfo.colorKey}Bg`];
  const textColor = colors[`${displayInfo.colorKey}Text`];

  const handlePress = async () => {
    Keyboard.dismiss();
    // 轻微触感反馈 (Selection)，这种震动比 Medium 更优雅
    await selectionAsync();
    setState((prevState) => ({ ...prevState, modalVisible: true }));
  };

  const handleSelect = async (newValue: any) => {
    if (newValue !== value) {
      // 触感反馈表示确认修改
      await notificationAsync(NotificationFeedbackType.Success);
      onUpdate({ [config.dbField]: newValue });
    }
    setState((prevState) => ({ ...prevState, modalVisible: false }));
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.6} // 稍微加强点击时的视觉缩减
        style={[styles.chip, { backgroundColor: bg }]}
        onPress={handlePress}
      >
        <Ionicons color={textColor} name={displayInfo.icon} size={14} />
        <Text style={[styles.chipText, { color: textColor }]}>
          {displayInfo.label}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        hardwareAccelerated={true}
        statusBarTranslucent={true}
        transparent={true}
        visible={state.modalVisible}
        onRequestClose={() =>
          setState((prevState) => ({ ...prevState, modalVisible: false }))
        }
      >
        <Pressable
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
          onPress={() =>
            setState((prevState) => ({ ...prevState, modalVisible: false }))
          }
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: colors.indicator },
                ]}
              />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {config.title}
              </Text>
            </View>

            {config.options.map((opt: any) => {
              const isSelected = opt.value === value;
              return (
                <TouchableOpacity
                  key={String(opt.value)}
                  style={[
                    styles.optionItem,
                    isSelected && { backgroundColor: colors.neutralBg },
                  ]}
                  onPress={() => handleSelect(opt.value)}
                >
                  <View style={styles.optionLeft}>
                    <Ionicons
                      color={isSelected ? colors.confirmButton : colors.text}
                      name={opt.icon}
                      size={20}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        { color: colors.text },
                        isSelected && { fontWeight: "600" },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons
                      color={colors.confirmButton}
                      name="checkmark-circle"
                      size={22}
                    />
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.cancelBtn, { backgroundColor: colors.neutralBg }]}
              onPress={() =>
                setState((prevState) => ({ ...prevState, modalVisible: false }))
              }
            >
              <Text style={[styles.cancelBtnText, { color: colors.subtitle }]}>
                取消
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 24,
  },
  modalHeader: { alignItems: "center", marginBottom: 20 },
  indicator: { width: 36, height: 5, borderRadius: 2.5, marginBottom: 12 },
  modalTitle: { fontSize: 17, fontWeight: "700" },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  optionLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  optionText: { fontSize: 16 },
  cancelBtn: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  cancelBtnText: { fontSize: 16, fontWeight: "600" },
});

export { EditableAttribute };
