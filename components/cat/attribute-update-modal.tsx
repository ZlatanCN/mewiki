import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { notificationAsync, NotificationFeedbackType } from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  useColorScheme,
  BackHandler,
} from "react-native";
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

  const colors =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const config = CAT_ATTRIBUTES_CONFIG[field];
  const filteredOptions = config?.options?.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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
        onClose(); // 如果 Modal 可见，执行关闭
        return true; // 返回 true 表示拦截该事件，不执行系统默认返回
      }
      return false; // 如果 Modal 不可见，不拦截
    };

    // 添加监听
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );

    // 清理函数：组件卸载或 visible 改变时移除监听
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

        <BottomSheetScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {filteredOptions?.length > 0 ? (
            <View style={styles.grid}>
              {filteredOptions?.map((opt) => {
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
                        updateCatMutation.mutate(
                          {
                            [config?.dbField]: opt.value,
                          },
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
  );
};

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  cancelBtn: { alignItems: "center", borderRadius: 18, paddingVertical: 16 },
  cancelText: { fontSize: 16, fontWeight: "700" },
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

export { AttributeUpdateModal };
