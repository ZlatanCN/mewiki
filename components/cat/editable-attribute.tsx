import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Keyboard,
  useColorScheme,
  BackHandler,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetFooter,
  BottomSheetTextInput,
  useBottomSheetModal,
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

const EditableAttribute = ({
  field,
  value,
  onUpdate,
}: EditableAttributeProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const isPresent = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { dismissAll } = useBottomSheetModal();

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const displayInfo = config.mapping[value];
  const filteredOptions = config.options.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  useEffect(() => {
    const handleBackPress = () => {
      if (isPresent.current) {
        bottomSheetRef.current?.dismiss();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );
    return () => subscription.remove();
  }, []); // 这里的依赖项为空，监听器全局唯一

  return (
    <>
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
          Keyboard.dismiss();
          await selectionAsync();
          dismissAll();
          setSearchQuery("");
          isPresent.current = true;
          bottomSheetRef.current?.present();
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

      <BottomSheetModal
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
          />
        )}
        backgroundStyle={[styles.background, { backgroundColor: colors.card }]}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        footerComponent={(props) => (
          <BottomSheetFooter {...props}>
            <View style={[styles.footer, { backgroundColor: colors.card }]}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.cancelBtn,
                  { backgroundColor: colors.cancelBtnBg },
                ]}
                onPress={() => bottomSheetRef.current?.dismiss()}
              >
                <Text style={[styles.cancelText, { color: colors.subtitle }]}>
                  取消
                </Text>
              </TouchableOpacity>
            </View>
          </BottomSheetFooter>
        )}
        handleIndicatorStyle={{ backgroundColor: colors.indicator }}
        index={0}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        ref={bottomSheetRef}
        snapPoints={["52%"]}
        onDismiss={() => {
          isPresent.current = false;
          setSearchQuery("");
        }}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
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

          <BottomSheetScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {filteredOptions.length > 0 ? (
              <View style={styles.grid}>
                {filteredOptions.map((opt) => {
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
                          // 选中的边框稍微细一点，颜色更亮
                          borderColor: isSelected
                            ? colors.confirmButton
                            : "transparent",
                          borderWidth: 1.5,
                        },
                      ]}
                      onPress={async () => {
                        if (!isSelected) {
                          await notificationAsync(
                            NotificationFeedbackType.Success,
                          );
                          onUpdate({ [config.dbField]: opt.value });
                        }
                        bottomSheetRef.current?.dismiss();
                      }}
                    >
                      <View style={styles.itemInner}>
                        <Ionicons
                          color={
                            isSelected ? colors.confirmButton : colors.text
                          }
                          name={opt.icon as any}
                          size={20}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.itemText,
                            {
                              color: colors.text,
                              fontWeight: isSelected ? "700" : "500", // 选中时加粗字体
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </View>

                      {/* 增加选中态的 Checkmark，提升 UX 直觉 */}
                      {isSelected && (
                        <Ionicons
                          color={colors.confirmButton}
                          name="checkmark-circle"
                          size={18}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={{ color: colors.subtitle }}>无结果</Text>
              </View>
            )}
          </BottomSheetScrollView>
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
  cancelBtn: { alignItems: "center", borderRadius: 18, paddingVertical: 16 },
  cancelText: { fontSize: 16, fontWeight: "700" },
  chip: {
    alignItems: "center",
    borderRadius: 10,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
  emptyState: { alignItems: "center", height: 120, justifyContent: "center" },
  footer: { paddingBottom: 24, paddingHorizontal: 20, paddingTop: 12 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  header: { paddingBottom: 16, paddingHorizontal: 20, paddingTop: 8 },
  item: {
    alignItems: "center",
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 16,
    width: "48.5%",
  },
  itemInner: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: 10,
  },
  itemText: {
    flex: 1,
    fontSize: 15,
  },
  modalContent: { flex: 1 },
  scrollContent: { paddingBottom: 100, paddingHorizontal: 20 },
  searchBox: {
    alignItems: "center",
    borderRadius: 14,
    flexDirection: "row",
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 15, height: "100%" },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
});

export { EditableAttribute };
