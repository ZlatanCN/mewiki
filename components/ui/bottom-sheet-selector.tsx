import React, { useCallback, useMemo, useRef } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFlatList,
  BottomSheetModal,
} from "@gorhom/bottom-sheet";

import { AUTH_THEME } from "@/constants/theme";

export type SelectorItem = {
  id: string;
  name: string;
};

export type BottomSheetSelectorProps = {
  items: SelectorItem[];
  selectedId: string | null;
  onSelect: (item: SelectorItem) => void;
  placeholder: string;
  label: string;
  isLoading?: boolean;
  disabled?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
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
}: BottomSheetSelectorProps) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? AUTH_THEME.dark : AUTH_THEME.light;

  const handlePresentModalPress = useCallback(() => {
    if (!disabled && !isLoading) {
      bottomSheetRef.current?.present();
    }
  }, [disabled, isLoading]);

  const handleCloseModalPress = useCallback(() => {
    bottomSheetRef.current?.dismiss();
  }, []);

  const selectedItem = useMemo(
    () => items.find((item: SelectorItem) => item.id === selectedId),
    [items, selectedId],
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
      />
    ),
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: SelectorItem }) => {
      const isSelected = item.id === selectedId;
      return (
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.listItem, { borderBottomColor: colors.inputBorder }]}
          onPress={() => {
            onSelect(item);
            handleCloseModalPress();
          }}
        >
          <Text
            style={[
              styles.listItemText,
              { color: isSelected ? colors.button : colors.text },
              isSelected && styles.listItemSelectedText,
            ]}
          >
            {item.name}
          </Text>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={24} color={colors.button} />
          )}
        </TouchableOpacity>
      );
    },
    [selectedId, colors, onSelect, handleCloseModalPress],
  );

  const ListEmptyComponent = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color={colors.button} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.subtitle }]}>
          暂无数据
        </Text>
      </View>
    );
  }, [isLoading, colors]);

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
        ]}
        onPress={handlePresentModalPress}
      >
        <Ionicons
          name={icon}
          size={20}
          color={colors.subtitle}
          style={styles.triggerIcon}
        />
        <Text
          style={[
            styles.triggerText,
            { color: selectedItem ? colors.text : colors.subtitle },
          ]}
          numberOfLines={1}
        >
          {selectedItem ? selectedItem.name : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.subtitle} />
      </TouchableOpacity>

      <BottomSheetModal
        ref={bottomSheetRef}
        index={0}
        snapPoints={["50%"]}
        backdropComponent={renderBackdrop}
        backgroundStyle={[
          styles.modalBackground,
          { backgroundColor: colors.card },
        ]}
        enablePanDownToClose={true}
      >
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: colors.title }]}>
            {label}
          </Text>
        </View>
        <BottomSheetFlatList
          data={items}
          keyExtractor={(item: SelectorItem) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={ListEmptyComponent}
          contentContainerStyle={styles.listContent}
        />
      </BottomSheetModal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    height: 52,
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  triggerIcon: {
    marginRight: 12,
  },
  triggerText: {
    flex: 1,
    fontSize: 16,
  },
  modalBackground: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  modalHeader: {
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 24,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listItemText: {
    fontSize: 16,
  },
  listItemSelectedText: {
    fontWeight: "600",
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
  },
});

export { BottomSheetSelector };
