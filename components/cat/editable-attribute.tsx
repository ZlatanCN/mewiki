import {
  useColorScheme,
  StyleSheet,
  Modal,
  Pressable,
  View,
  TouchableOpacity,
  Text,
  Keyboard,
  TextInput,
  ScrollView,
  Dimensions,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useState } from "react";
import {
  notificationAsync,
  NotificationFeedbackType,
  selectionAsync,
} from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import {
  AttributeField,
  CAT_ATTRIBUTES_CONFIG,
} from "@/constants/cat-attributes";
import { EDITABLE_ATTRIBUTE_THEME } from "@/constants/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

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
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const overlayOpacity = useSharedValue(0);
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    modalVisible: false,
    searchQuery: "",
  });
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[String(value)];
  const filteredOptions = config.options.filter((opt: any) =>
    opt.label.toLowerCase().includes(state.searchQuery.toLowerCase()),
  );
  const bg =
    colors[`${displayInfo.colorKey}Bg` as keyof typeof colors] ||
    colors.neutralBg;
  const textColor =
    colors[`${displayInfo.colorKey}Text` as keyof typeof colors] || colors.text;

  const openModal = async () => {
    Keyboard.dismiss();
    await selectionAsync();

    setState((prev) => ({
      ...prev,
      searchQuery: "",
      modalVisible: true,
    }));

    translateY.value = withTiming(0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });

    overlayOpacity.value = withTiming(1, {
      duration: 250,
    });
  };

  const finishClose = () => {
    setState((prev) => ({
      ...prev,
      modalVisible: false,
    }));
  };

  const closeModal = () => {
    translateY.value = withTiming(
      SCREEN_HEIGHT,
      {
        duration: 220,
        easing: Easing.in(Easing.cubic),
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(finishClose);
        }
      },
    );

    overlayOpacity.value = withTiming(0, {
      duration: 200,
    });
  };

  const handleSelect = async (newValue: any) => {
    if (newValue !== value) {
      await notificationAsync(NotificationFeedbackType.Success);
      onUpdate({ [config.dbField]: newValue });
    }
    closeModal();
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.6}
        style={[styles.chip, { backgroundColor: bg }]}
        onPress={openModal}
      >
        <Ionicons color={textColor} name={displayInfo.icon as any} size={14} />
        <Text style={[styles.chipText, { color: textColor }]}>
          {displayInfo.label}
        </Text>
      </TouchableOpacity>

      <Modal
        hardwareAccelerated
        statusBarTranslucent
        transparent
        animationType="none"
        visible={state.modalVisible}
      >
        <View style={styles.fullscreen}>
          {/* 遮罩 */}
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal}>
            <Animated.View
              style={[
                styles.overlay,
                { backgroundColor: colors.overlay },
                overlayStyle,
              ]}
            />
          </Pressable>

          {/* Bottom Sheet */}
          <KeyboardAvoidingView behavior="padding" style={styles.container}>
            <Animated.View style={[styles.sheet, sheetStyle]}>
              <Pressable
                style={[styles.modalContent, { backgroundColor: colors.card }]}
                onPress={(e) => e.stopPropagation()}
              >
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

                <View
                  style={[
                    styles.searchContainer,
                    { backgroundColor: colors.searchBg },
                  ]}
                >
                  <Ionicons color={colors.subtitle} name="search" size={18} />
                  <TextInput
                    clearButtonMode="while-editing"
                    placeholder="搜索选项..."
                    placeholderTextColor={colors.subtitle}
                    returnKeyType="done"
                    style={[styles.searchInput, { color: colors.text }]}
                    value={state.searchQuery}
                    onChangeText={(text) =>
                      setState((prev) => ({
                        ...prev,
                        searchQuery: text,
                      }))
                    }
                  />
                </View>

                <ScrollView
                  showsVerticalScrollIndicator
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                  style={styles.scrollArea}
                >
                  <View style={styles.gridContainer}>
                    {filteredOptions.map((opt: any) => {
                      const isSelected = opt.value === value;

                      return (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          key={String(opt.value)}
                          style={[
                            styles.gridItem,
                            {
                              backgroundColor: isSelected
                                ? colors.selectedItemBg
                                : colors.itemBg,
                            },
                            isSelected && {
                              borderColor: colors.confirmButton,
                              borderWidth: 1.5,
                            },
                          ]}
                          onPress={() => handleSelect(opt.value)}
                        >
                          <Ionicons
                            color={
                              isSelected ? colors.confirmButton : colors.text
                            }
                            name={opt.icon}
                            size={18}
                          />
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.optionText,
                              { color: colors.text },
                              isSelected && { fontWeight: "700" },
                            ]}
                          >
                            {opt.label}
                          </Text>
                          {isSelected && (
                            <Ionicons
                              color={colors.confirmButton}
                              name="checkmark-circle"
                              size={16}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {filteredOptions.length === 0 && (
                    <Text
                      style={[styles.emptyText, { color: colors.subtitle }]}
                    >
                      未找到匹配的{config.title}
                    </Text>
                  )}
                </ScrollView>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.cancelBtn,
                    { backgroundColor: colors.cancelBtnBg },
                  ]}
                  onPress={closeModal}
                >
                  <Text
                    style={[styles.cancelBtnText, { color: colors.subtitle }]}
                  >
                    取消
                  </Text>
                </TouchableOpacity>
              </Pressable>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  cancelBtn: {
    alignItems: "center",
    borderRadius: 18,
    marginTop: 12,
    padding: 16,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  chip: {
    alignItems: "center",
    borderRadius: 10,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  container: {
    width: "100%",
  },
  emptyText: {
    fontSize: 14,
    marginTop: 60,
    textAlign: "center",
  },
  fullscreen: {
    flex: 1,
    justifyContent: "flex-end",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridItem: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 18,
    width: "48.5%",
  },
  indicator: {
    borderRadius: 2.5,
    height: 5,
    marginBottom: 12,
    width: 40,
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: SCREEN_HEIGHT * 0.85,
    minHeight: SCREEN_HEIGHT * 0.55,
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  optionText: {
    flex: 1,
    fontSize: 15,
  },
  overlay: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 4,
  },
  searchContainer: {
    alignItems: "center",
    borderRadius: 14,
    flexDirection: "row",
    gap: 10,
    height: 48,
    marginBottom: 16,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: "100%",
  },
  sheet: {
    width: "100%",
  },
});

export { EditableAttribute };
