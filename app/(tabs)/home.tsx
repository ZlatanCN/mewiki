import { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { HOME_THEME } from "@/constants/theme";
import { CatCard } from "@/components/cat/cat-card";
import { SearchBar } from "@/components/ui/search-bar";
import { AddCatModal } from "@/components/cat/add-cat-modal";
import { useCats } from "@/hooks/cat";
import { useUser } from "@/hooks/auth";
import { useDebounce } from "@/hooks";
import { CatWithStats } from "@/types/cat";

type HomePageState = {
  searchInput: string;
  isModalVisible: boolean;
};

const HomePage = () => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const listRef = useRef<FlashListRef<CatWithStats>>(null);
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const [state, setState] = useState<HomePageState>({
    searchInput: "",
    isModalVisible: false,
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
      <View
        style={[styles.errorContainer, { backgroundColor: theme.background }]}
      >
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
        data={cats}
        keyboardDismissMode={"on-drag"}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          // 只有在加载完成且确实没数据时才显示
          !isLoading && !isFetching && cats.length === 0 ? (
            <View style={styles.emptyWrapper}>
              <Text style={styles.emptyEmoji}>🐾</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                喵？竟然没有找到...
              </Text>
              <Text style={[styles.emptySub, { color: theme.placeholder }]}>
                猫咪可能正躲在某个纸箱里睡觉呢，{"\n"}换个名字再呼唤它们吧。
              </Text>
            </View>
          ) : null
        }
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
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
              onPress={() =>
                setState((prev) => ({ ...prev, isModalVisible: true }))
              }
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
        renderItem={({ item }) => <CatCard cat={item} />}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />

      {user?.campus_id && (
        <AddCatModal
          campusId={user.campus_id}
          visible={state.isModalVisible}
          onClose={() =>
            setState((prev) => ({ ...prev, isModalVisible: false }))
          }
          onSuccess={() => {
            setState((prev) => ({ ...prev, isModalVisible: false }));
            queryClient.invalidateQueries({ queryKey: ["cats"] });
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 8 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 14, fontWeight: "500" },
  emptyWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 4,
    margin: 4,
    gap: 4,
  },
  searchWrapper: {
    flex: 1,
  },
  addButton: {
    height: 50, // 与 SearchBar 高度严格一致
    width: 50, // 正方形按钮
    borderRadius: 16, // 与 SearchBar 圆角严格一致
    borderWidth: 1, // 与 SearchBar 边框粗细一致
    justifyContent: "center",
    alignItems: "center",
  },
});

export default HomePage;
