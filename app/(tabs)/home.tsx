import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  RefreshControl,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMessage } from "@/components/ui/message";
import { HOME_THEME } from "@/constants/theme";
import { CatCard } from "@/components/cat/cat-card";
import { RefreshIndicator } from "@/components/ui/refresh-indicator";
import { useCats, useCatListLike } from "@/hooks";

const HomePage = () => {
  const message = useMessage();
  const colorScheme = useColorScheme();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useCats();
  const { mutate: toggleLike } = useCatListLike();

  const theme = colorScheme === "dark" ? HOME_THEME.dark : HOME_THEME.light;
  const cats = data?.pages.flat() ?? [];
  const isRefreshing = isFetching && !isLoading;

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
        <Text>加载中...</Text>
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
        keyExtractor={(item) => item.id}
        ListFooterComponent={
          hasNextPage ? <RefreshIndicator refreshing={isFetching} /> : null
        }
        masonry={true}
        numColumns={2}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refetch} />
        }
        renderItem={({ item }) => (
          <CatCard cat={item} onLike={(id) => toggleLike(id)} />
        )}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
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
