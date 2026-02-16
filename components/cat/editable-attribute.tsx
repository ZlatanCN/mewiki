import { useState, useRef, useMemo } from "react";
import {
  useColorScheme,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Keyboard,
  Dimensions,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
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

type Option = {
  value: any;
  label: string;
  icon: string;
};

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const EditableAttribute = ({
  field,
  value,
  onUpdate,
}: EditableAttributeProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const [searchQuery, setSearchQuery] = useState("");

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[String(value)];

  const filteredOptions = useMemo(
    () =>
      config.options.filter((opt: Option) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [config.options, searchQuery],
  );

  const bg =
    colors[`${displayInfo.colorKey}Bg` as keyof typeof colors] ||
    colors.neutralBg;
  const textColor =
    colors[`${displayInfo.colorKey}Text` as keyof typeof colors] || colors.text;

  const openModal = async () => {
    Keyboard.dismiss();
    await selectionAsync();
    setSearchQuery("");
    bottomSheetRef.current?.present();
  };

  const closeModal = () => {
    bottomSheetRef.current?.dismiss();
  };

  const handleSelect = async (newValue: any) => {
    if (newValue !== value) {
      await notificationAsync(NotificationFeedbackType.Success);
      onUpdate({ [config.dbField]: newValue });
    }
    closeModal();
  };

  // 将选项分成每行两个
  const rows = useMemo(() => {
    const result: Option[][] = [];
    for (let i = 0; i < filteredOptions.length; i += 2) {
      result.push(filteredOptions.slice(i, i + 2));
    }
    return result;
  }, [filteredOptions]);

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

      <BottomSheetModal
        enablePanDownToClose
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
          />
        )}
        backgroundStyle={[styles.background, { backgroundColor: colors.card }]}
        handleIndicatorStyle={{ backgroundColor: colors.indicator }}
        keyboardBlurBehavior="restore"
        ref={bottomSheetRef}
      >
        {/* 固定头部 */}
        <View style={[styles.header]}>
          <Text style={[styles.title, { color: colors.text }]}>
            {config.title}
          </Text>
          <View
            style={[styles.searchBox, { backgroundColor: colors.searchBg }]}
          >
            <Ionicons color={colors.subtitle} name="search" size={18} />
            <BottomSheetTextInput
              placeholder="搜索选项..."
              placeholderTextColor={colors.subtitle}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* 可滚动内容区域 */}
        <BottomSheetScrollView
          showsVerticalScrollIndicator
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          style={styles.scrollView}
        >
          {rows.length > 0 ? (
            <View style={styles.grid}>
              {rows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.row}>
                  {row.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        key={String(opt.value)}
                        style={[
                          styles.item,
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
                          name={opt.icon as any}
                          size={18}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.itemText,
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
                  {/* 如果只有一项，填充空白占位 */}
                  {row.length === 1 && <View style={styles.itemPlaceholder} />}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                未找到匹配的{config.title}
              </Text>
            </View>
          )}
        </BottomSheetScrollView>

        {/* 固定底部 */}
        <View style={styles.footer}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.cancelBtn, { backgroundColor: colors.cancelBtnBg }]}
            onPress={closeModal}
          >
            <Text style={[styles.cancelText, { color: colors.subtitle }]}>
              取消
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetModal>
    </>
  );
};

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  cancelBtn: {
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 16,
  },

  cancelText: {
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
  emptyState: {
    alignItems: "center",
    height: 200,
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
  },
  footer: {
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  grid: {
    gap: 12,
  },
  header: {
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  item: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 18,
    width: "48.5%",
  },
  itemPlaceholder: {
    flex: 1,
  },
  itemText: {
    flex: 1,
    fontSize: 15,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },
  scrollContent: {
    minHeight: SCREEN_HEIGHT * 0.55,
    padding: 20,
    paddingBottom: 8,
  },

  scrollView: {
    flex: 1,
  },
  searchBox: {
    alignItems: "center",
    borderRadius: 14,
    flexDirection: "row",
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: "100%",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
});

export { EditableAttribute };
