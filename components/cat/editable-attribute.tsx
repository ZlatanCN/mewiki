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
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useState } from "react";
import {
  notificationAsync,
  NotificationFeedbackType,
  selectionAsync,
} from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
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
  const colorScheme = useColorScheme();
  const [state, setState] = useState({
    modalVisible: false,
    searchQuery: "",
  });

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[String(value)];
  const bg =
    colors[`${displayInfo.colorKey}Bg` as keyof typeof colors] ||
    colors.neutralBg;
  const textColor =
    colors[`${displayInfo.colorKey}Text` as keyof typeof colors] || colors.text;
  const filteredOptions = config.options.filter((opt: any) =>
    opt.label.toLowerCase().includes(state.searchQuery.toLowerCase()),
  );

  const handlePress = async () => {
    Keyboard.dismiss();
    await selectionAsync();
    setState((prev) => ({ ...prev, modalVisible: true, searchQuery: "" }));
  };

  const handleSelect = async (newValue: any) => {
    if (newValue !== value) {
      await notificationAsync(NotificationFeedbackType.Success);
      onUpdate({ [config.dbField]: newValue });
    }
    setState((prev) => ({ ...prev, modalVisible: false }));
  };

  const closeModal = () => {
    setState((prev) => ({ ...prev, modalVisible: false }));
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.6}
        style={[styles.chip, { backgroundColor: bg }]}
        onPress={handlePress}
      >
        <Ionicons color={textColor} name={displayInfo.icon as any} size={14} />
        <Text style={[styles.chipText, { color: textColor }]}>
          {displayInfo.label}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="none"
        hardwareAccelerated={true}
        statusBarTranslucent={true}
        transparent={true}
        visible={state.modalVisible}
        onRequestClose={closeModal}
      >
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
        >
          <Pressable style={[styles.overlay]} onPress={closeModal}>
            {/* 阻止点击内容区域关闭 Modal */}
            <KeyboardAvoidingView behavior="padding" style={styles.container}>
              <Animated.View
                entering={SlideInDown.springify()
                  .damping(15)
                  .stiffness(120)
                  .duration(250)}
                exiting={SlideOutDown.duration(200)}
              >
                <Pressable
                  style={[
                    styles.modalContent,
                    { backgroundColor: colors.card },
                  ]}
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

                  {/* 搜索框 UI */}
                  <View
                    style={[
                      styles.searchContainer,
                      { backgroundColor: colors.searchBg },
                    ]}
                  >
                    <Ionicons color={colors.subtitle} name="search" size={18} />
                    <TextInput
                      clearButtonMode="while-editing"
                      enterKeyHint="done"
                      placeholder={`搜索选项...`}
                      placeholderTextColor={colors.subtitle}
                      returnKeyType="done"
                      style={[styles.searchInput, { color: colors.text }]}
                      value={state.searchQuery}
                      onChangeText={(text) =>
                        setState((prev) => ({ ...prev, searchQuery: text }))
                      }
                    />
                  </View>

                  {/* 3. 核心修复：ScrollView 的布局与滑动 */}
                  <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={true}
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
                                style={styles.checkIcon}
                              />
                            )}
                          </TouchableOpacity>
                        );
                      })}
                      {/* 占位 View，确保奇数个时左对齐 */}
                      {filteredOptions.length % 2 !== 0 && (
                        <View style={styles.gridItemPlaceholder} />
                      )}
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
          </Pressable>
        </Animated.View>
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
  checkIcon: {
    marginLeft: "auto",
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
  gridItemPlaceholder: {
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
    marginRight: 2,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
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
});

export { EditableAttribute };
