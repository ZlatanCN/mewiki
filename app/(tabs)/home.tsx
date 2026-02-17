import { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { selectionAsync } from "expo-haptics";
import { HOME_THEME } from "@/constants/theme";
import { AddCatModal, CatCard, CatCardSkeleton } from "@/components/cat";
import { useCats } from "@/hooks/cat";
import { useDebounce } from "@/hooks";
import { CatWithStats } from "@/types/cat";
import { SearchBar } from "@/components/ui";

type HomePageState = {
  searchInput: string;
  addCatModalVisible: boolean;
};

const HomePage = () => {
  const colorScheme = useColorScheme();
  const listRef = useRef<FlashListRef<CatWithStats>>(null);
  const [state, setState] = useState<HomePageState>({
    searchInput: "",
    addCatModalVisible: false,
  });
  const debouncedSearch = useDebounce(state.searchInput, 300);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useCats(debouncedSearch);

  const theme = colorScheme === "dark" ? HOME_THEME.dark : HOME_THEME.light;
  const cats = data?.pages.flat() ?? [];
  const isRefreshing = isFetching && !isLoading;

  const handleSearchChange = (text: string) => {
    setState((prevState) => ({
      ...prevState,
      searchInput: text,
    }));
  };

  if (isError) {
    return (
      <View style={[styles.errorContainer]}>
        <Text style={[styles.errorText, { color: theme.error }]}>
          加载失败，请检查网络
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <FlashList
        contentContainerStyle={[
          styles.listContent,
          // 当没有数据时，让容器占满可用高度
          cats.length === 0 && { flexGrow: 1 },
        ]}
        data={isLoading ? [] : cats}
        keyboardDismissMode={"on-drag"}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={() => {
          // 初始加载状态：显示骨架屏
          if (isLoading) {
            return (
              <View style={styles.skeletonWrapper}>
                {/* 循环渲染骨架屏，模拟两列布局 */}
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((key) => (
                  <View key={key} style={styles.skeletonItem}>
                    <CatCardSkeleton />
                  </View>
                ))}
              </View>
            );
          }

          // 只有在真正加载完、没数据、且不是正在静默刷新时显示空提示
          if (!isFetching && cats.length === 0) {
            return (
              <View style={styles.emptyWrapper}>
                <Text style={styles.emptyEmoji}>🐾</Text>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  喵？竟然没有找到...
                </Text>
                <Text style={[styles.emptySub, { color: theme.placeholder }]}>
                  猫咪可能正躲在某个纸箱里睡觉呢，{"\n"}换个名字再呼唤它们吧。
                </Text>
              </View>
            );
          }

          return null;
        }}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <View style={styles.searchWrapper}>
              <SearchBar
                isSearching={isFetching}
                value={state.searchInput}
                onChangeText={handleSearchChange}
              />
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              style={[
                styles.addButton,
                {
                  borderColor: theme.border,
                },
              ]}
              onPress={async () => {
                await selectionAsync();

                setState((prevState) => ({
                  ...prevState,
                  addCatModalVisible: true,
                }));
              }}
            >
              <Ionicons
                color={theme.icon} // 使用搜索栏同色图标
                name="add" // 使用更细、更简洁的加号
                size={24}
              />
            </TouchableOpacity>
          </View>
        }
        masonry={true}
        numColumns={2}
        ref={listRef}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={theme.confirmButton}
            onRefresh={refetch}
          />
        }
        renderItem={({ item, index }) => (
          // Note: FlashList with masonry={true} may not fully support entering animations
          <Animated.View entering={FadeInUp.delay(index * 50).springify()}>
            <CatCard cat={item} />
          </Animated.View>
        )}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />

      <AddCatModal
        visible={state.addCatModalVisible}
        onClose={() =>
          setState((prevState) => ({ ...prevState, addCatModalVisible: false }))
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  addButton: {
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    height: 50,
    justifyContent: "center",
    width: 50,
  },
  container: { flex: 1 },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyWrapper: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  errorContainer: { alignItems: "center", flex: 1, justifyContent: "center" },
  errorText: { fontSize: 14, fontWeight: "500" },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    margin: 4,
    paddingBottom: 4,
  },
  listContent: { padding: 8 },
  searchWrapper: {
    flex: 1,
  },
  skeletonItem: {
    width: "50%",
  },
  skeletonWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});

export default HomePage;
