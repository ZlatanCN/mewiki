import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  RefreshControl,
  StatusBar,
} from "react-native";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMessage } from "@/components/ui/message";
import { HOME_THEME } from "@/constants/theme";
import { MOCK_CATS } from "@/data/mock";
import { catsService } from "@/services/cats";
import { Cat } from "@/types/cat";
import { CatCard } from "@/components/cat/cat-card";
import { RefreshIndicator } from "@/components/ui/refresh-indicator";

const IS_MOCK = process.env.NODE_ENV === "development";

const HomePage = () => {
  const queryClient = useQueryClient();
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
  } = useInfiniteQuery({
    queryKey: ["cats"],
    queryFn: IS_MOCK
      ? () => Promise.resolve(MOCK_CATS)
      : ({ pageParam = 0 }) => catsService.getCats({ pageParam }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 20 ? allPages.length : undefined,
    initialPageParam: 0,
    initialData: IS_MOCK ? { pages: [MOCK_CATS], pageParams: [0] } : undefined,
  });
  const likeMutation = useMutation({
    mutationFn: (catId: string) => catsService.toggleLike(catId),
    onMutate: async (catId) => {
      await queryClient.cancelQueries({ queryKey: ["cats"] });
      const previousCats = queryClient.getQueryData(["cats"]);

      queryClient.setQueryData(["cats"], (old: any) => ({
        ...old,
        pages: old.pages.map((page: Cat[]) =>
          page.map((cat) =>
            cat.id === catId
              ? {
                  ...cat,
                  is_liked: !cat.is_liked,
                  likes_count: cat.is_liked
                    ? cat.likes_count - 1
                    : cat.likes_count + 1,
                }
              : cat,
          ),
        ),
      }));

      return { previousCats };
    },
    onError: (err, catId, context) => {
      queryClient.setQueryData(["cats"], context?.previousCats);
      message.error("点赞失败，请重试");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });

  const theme = colorScheme === "dark" ? HOME_THEME.dark : HOME_THEME.light;
  const cats = data?.pages.flat() ?? [];
  const isRefreshing = isFetching && !isLoading;

  // 错误状态
  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>加载失败</Text>
      </View>
    );
  }

  // 初始加载
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>加载中...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <FlashList
        contentContainerStyle={styles.listContent}
        data={cats}
        keyExtractor={(item) => item.id}
        ListFooterComponent={
          hasNextPage ? <RefreshIndicator refreshing={isFetching} /> : null
        }
        // ListHeaderComponent={
        //   <View style={styles.header}>
        //     <Text
        //       style={[
        //         styles.title,
        //         { color: colorScheme === "dark" ? "#E8E8E8" : "#2D3436" },
        //       ]}
        //     >
        //       发现猫咪
        //     </Text>
        //   </View>
        // }
        masonry={true}
        numColumns={2}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refetch} />
        }
        renderItem={({ item }) => (
          <CatCard cat={item} onLike={(id) => likeMutation.mutate(id)} />
        )}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: "bold" },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#FF4757" },
});

export default HomePage;
