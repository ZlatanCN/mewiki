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
import { HOME_THEME, ADD_CAT_MODAL_THEME } from "@/constants/theme";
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
  const modalTheme =
    colorScheme === "dark"
      ? ADD_CAT_MODAL_THEME.dark
      : ADD_CAT_MODAL_THEME.light;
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
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>加载失败</Text>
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
          <SearchBar
            isSearching={isFetching}
            value={state.searchInput}
            onChangeText={handleSearchChange}
          />
        }
        masonry={true}
        numColumns={2}
        ref={listRef}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refetch} />
        }
        renderItem={({ item }) => <CatCard cat={item} />}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setState((prev) => ({ ...prev, isModalVisible: true }))}
      >
        <Ionicons
          name="add-circle"
          size={56}
          color={modalTheme.confirmButton}
        />
      </TouchableOpacity>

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
  errorText: { color: "#FF4757" },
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
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
  },
});

export default HomePage;
