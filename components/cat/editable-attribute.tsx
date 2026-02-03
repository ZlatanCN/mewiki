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
        animationType="slide"
        hardwareAccelerated={true}
        statusBarTranslucent={true}
        transparent={true}
        visible={state.modalVisible}
        onRequestClose={closeModal}
      >
        <Pressable
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
          onPress={closeModal}
        >
          {/* 阻止点击内容区域关闭 Modal */}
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

            {/* 搜索框 UI */}
            <View
              style={[
                styles.searchContainer,
                { backgroundColor: colors.neutralBg },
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
                            ? colorScheme === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : colors.neutralBg
                            : colorScheme === "dark"
                              ? "rgba(255,255,255,0.02)"
                              : "rgba(0,0,0,0.02)",
                        },
                        isSelected && {
                          borderColor: colors.confirmButton,
                          borderWidth: 1.5,
                        },
                      ]}
                      onPress={() => handleSelect(opt.value)}
                    >
                      <Ionicons
                        color={isSelected ? colors.confirmButton : colors.text}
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
                <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                  未找到匹配的{config.title}
                </Text>
              )}
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.cancelBtn, { backgroundColor: colors.neutralBg }]}
              onPress={closeModal}
            >
              <Text style={[styles.cancelBtnText, { color: colors.subtitle }]}>
                取消
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  // --- 外部 Chip 样式 ---
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // --- Modal 基础布局 ---
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    // 限制 Modal 最大高度，防止冲出屏幕
    maxHeight: SCREEN_HEIGHT * 0.85,
    // 核心修复：确保 Modal 展开时有一个舒适的基础高度
    minHeight: SCREEN_HEIGHT * 0.55,
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  indicator: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  // --- 搜索框 UI ---
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    borderRadius: 14,
    height: 48,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: "100%",
  },

  // --- 核心滚动区域修复 ---
  scrollArea: {
    // 强制占据剩余所有垂直空间
    flex: 1,
  },
  scrollContent: {
    // 允许内部内容撑开，并保持底部间距
    flexGrow: 1,
    paddingVertical: 4,
  },

  // --- 网格布局控制 ---
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    // 左右对齐，中间留空
    justifyContent: "space-between",
  },
  gridItem: {
    // 使用 48.5% 确保一行两个，并留出微小间隙
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    // 增加垂直高度，让点击区域更舒适
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "transparent",
    gap: 8,
  },
  gridItemPlaceholder: {
    width: "48.5%",
  },

  // --- 选项内部元素 ---
  optionText: {
    fontSize: 15,
    flex: 1,
    marginRight: 2,
  },
  checkIcon: {
    // 将对号推至最右侧
    marginLeft: "auto",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 60,
    fontSize: 14,
  },

  // --- 底部取消按钮 ---
  cancelBtn: {
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: "700",
  },
});

export { EditableAttribute };
