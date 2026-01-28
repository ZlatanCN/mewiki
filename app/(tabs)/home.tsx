import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  RefreshControl,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { HOME_THEME } from "@/constants/theme";
import { CatCard } from "@/components/cat/cat-card";
import { RefreshIndicator } from "@/components/ui/refresh-indicator";
import {
  FloatingSearchBar,
  FloatingSearchBarRef,
} from "@/components/ui/floating-search-bar";
import { useCats } from "@/hooks/cat";
import { useDebounce } from "@/hooks";
import { CatWithStats } from "@/types/cat";
type HomePageState = {
  searchInput: string;
};

const HomePage = () => {
  const colorScheme = useColorScheme();
  const listRef = useRef<FlashListRef<CatWithStats>>(null);
  const searchBarRef = useRef<FloatingSearchBarRef>(null);
  const [state, setState] = useState<HomePageState>({
    searchInput: "",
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

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    // 滚动事件通过 ref 传递给 FloatingSearchBar 处理显示/隐藏逻辑
    searchBarRef.current?.handleScroll(event);
  };

  // 搜索变化时滚动到顶部
  useEffect(() => {
    if (listRef.current && debouncedSearch != null) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [debouncedSearch]);

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>加载失败</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <FlashList
        contentContainerStyle={styles.listContent}
        data={cats}
        keyboardDismissMode={"on-drag"}
        keyExtractor={(item) => item.id}
        ListFooterComponent={
          hasNextPage ? <RefreshIndicator refreshing={isFetching} /> : null
        }
        ListHeaderComponent={
          <FloatingSearchBar
            ref={searchBarRef}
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
        onScroll={handleScroll}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 8 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#FF4757" },
});

export default HomePage;
