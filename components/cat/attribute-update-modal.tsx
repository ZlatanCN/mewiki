import React, { useEffect, useRef, useState } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  useColorScheme,
  BackHandler,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetTextInput,
  useBottomSheetScrollableCreator,
} from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";

import { useMessage } from "../ui";
import { EDITABLE_ATTRIBUTE_THEME } from "@/constants/theme";
import {
  AttributeField,
  CAT_ATTRIBUTES_CONFIG,
} from "@/constants/cat-attributes";
import { useUpdateCat } from "@/hooks/cat";

type AttributeUpdateModalProps = {
  catId: string;
  field: AttributeField;
  visible: boolean;
  onClose: () => void;
  value: any;
};

const AttributeUpdateModal = ({
  visible,
  onClose,
  field,
  value,
  catId,
}: AttributeUpdateModalProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const [searchQuery, setSearchQuery] = useState("");
  const updateCatMutation = useUpdateCat(catId);
  const message = useMessage();
  const BottomSheetScrollable = useBottomSheetScrollableCreator();

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const filteredOptions =
    config?.options?.filter((opt) =>
      opt.label.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  useEffect(() => {
    if (visible) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [visible]);

  useEffect(() => {
    const handleBackPress = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );
    return () => subscription.remove();
  }, [visible, onClose]);

  return (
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
              onPress={onClose}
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
        setSearchQuery("");
        onClose();
      }}
    >
      <View style={styles.modalContent}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            {config?.title}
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

        <FlashList
          contentContainerStyle={styles.listContent}
          data={filteredOptions}
          keyExtractor={(item) => String(item.value)}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Text style={{ color: colors.subtitle }}>无结果</Text>
            </View>
          )}
          numColumns={2}
          renderItem={({ item: opt }: { item: any }) => {
            const isSelected = opt.value === value;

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
                      borderColor: isSelected
                        ? colors.confirmButton
                        : "transparent",
                    },
                  ]}
                  onPress={async () => {
                    if (!isSelected) {
                      await notificationAsync(NotificationFeedbackType.Success);
                      updateCatMutation.mutate(
                        { [config?.dbField]: opt.value },
                        {
                          onSuccess: () => {
                            message.success(`${config?.title}成功`);
                          },
                        },
                      );
                    }
                    onClose();
                  }}
                >
                  <View style={styles.itemInner}>
                    <Ionicons
                      color={isSelected ? colors.confirmButton : colors.text}
                      name={opt.icon as any}
                      size={20}
                    />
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
                      {opt.label}
                    </Text>
                  </View>

                  {isSelected && (
                    <Ionicons
                      color={colors.confirmButton}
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
  itemInner: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: 10,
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
});

export { AttributeUpdateModal };
