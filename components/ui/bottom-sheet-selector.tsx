import React, { useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetTextInput,
  useBottomSheetScrollableCreator,
} from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";

import { AUTH_THEME } from "@/constants/theme";

type SelectorItem = {
  id: string;
  name: string;
};

type BottomSheetSelectorProps = {
  items: SelectorItem[];
  selectedId: string | null;
  onSelect: (item: SelectorItem) => void;
  placeholder: string;
  label: string;
  isLoading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  triggerStyle?: StyleProp<ViewStyle>;
  triggerTextStyle?: StyleProp<TextStyle>;
  placeholderColor?: string;
};

const BottomSheetSelector = ({
  items,
  selectedId,
  onSelect,
  placeholder,
  label,
  isLoading = false,
  disabled = false,
  icon,
  triggerStyle,
  triggerTextStyle,
  placeholderColor,
}: BottomSheetSelectorProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const [searchQuery, setSearchQuery] = useState("");
  const BottomSheetScrollable = useBottomSheetScrollableCreator();

  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;
  const selectedItem = items.find((item) => item.id === selectedId);
  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePresentModalPress = () => {
    if (!disabled && !isLoading) {
      bottomSheetRef.current?.present();
    }
  };

  const handleClose = () => {
    bottomSheetRef.current?.dismiss();
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.input,
            borderColor: colors.inputBorder,
            opacity: disabled ? 0.6 : 1,
          },
          triggerStyle,
        ]}
        onPress={handlePresentModalPress}
      >
        {icon != null && (
          <Ionicons
            color={placeholderColor ?? colors.subtitle}
            name={icon}
            size={20}
            style={styles.triggerIcon}
          />
        )}

        <Text
          numberOfLines={1}
          style={[
            styles.triggerText,
            {
              color: selectedItem
                ? colors.text
                : (placeholderColor ?? colors.subtitle),
            },
            selectedItem ? triggerTextStyle : undefined,
          ]}
        >
          {selectedItem ? selectedItem.name : placeholder}
        </Text>
        <Ionicons
          color={placeholderColor ?? colors.subtitle}
          name="chevron-down"
          size={20}
        />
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
                onPress={handleClose}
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
        stackBehavior={"push"}
        onDismiss={() => {
          setSearchQuery("");
        }}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>{label}</Text>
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

          <FlashList
            contentContainerStyle={styles.listContent}
            data={filteredItems}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={() => (
              <View style={styles.emptyState}>
                <Text style={{ color: colors.subtitle }}>无结果</Text>
              </View>
            )}
            numColumns={2}
            renderItem={({ item }: { item: SelectorItem }) => {
              const isSelected = item.id === selectedId;

              return (
                <View style={styles.itemWrapper}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                      styles.item,
                      {
                        backgroundColor: isSelected
                          ? colors.selectedItemBg
                          : colors.itemBg,
                        borderColor: isSelected ? colors.button : "transparent",
                      },
                    ]}
                    onPress={() => {
                      onSelect(item);
                      handleClose();
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.itemText,
                        {
                          color: colors.text,
                          fontWeight: isSelected ? "700" : "500",
                        },
                      ]}
                    >
                      {item.name}
                    </Text>

                    {isSelected && (
                      <Ionicons
                        color={colors.button}
                        name="checkmark-circle"
                        size={18}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              );
            }}
            renderScrollComponent={BottomSheetScrollable}
          />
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
  emptyState: {
    alignItems: "center",
    paddingTop: 40,
  },
  footer: {
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  item: {
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1.5,
    flexDirection: "row",
    height: 56,
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  itemText: {
    flex: 1,
    fontSize: 14,
  },
  itemWrapper: {
    flex: 1,
    padding: 5,
  },
  listContent: {
    paddingBottom: 120,
    paddingHorizontal: 15,
  },
  modalContent: {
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
  trigger: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    height: 52,
    paddingHorizontal: 16,
  },
  triggerIcon: {
    marginRight: 12,
  },
  triggerText: {
    flex: 1,
    fontSize: 16,
  },
});

export type { SelectorItem, BottomSheetSelectorProps };
export { BottomSheetSelector };
