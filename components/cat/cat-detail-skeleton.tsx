import {
  View,
  StyleSheet,
  Dimensions,
  useColorScheme,
  ScrollView,
} from "react-native";
import { Skeleton } from "@/components/ui";
import { CAT_DETAIL_SKELETON_THEME } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CAROUSEL_HEIGHT = SCREEN_WIDTH * 1.33;

const CatDetailSkeleton = () => {
  const colorScheme = useColorScheme();
  const colors =
    colorScheme === "dark"
      ? CAT_DETAIL_SKELETON_THEME.dark
      : CAT_DETAIL_SKELETON_THEME.light;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Skeleton borderRadius={0} height={CAROUSEL_HEIGHT} width="100%" />

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.nameRow}>
            <Skeleton borderRadius={4} height={24} width="40%" />
            <Skeleton borderRadius={18} height={36} width={36} />
          </View>

          <View style={styles.locationRow}>
            <Skeleton borderRadius={4} height={16} width="60%" />
          </View>

          <Skeleton
            borderRadius={8}
            height={60}
            style={{ marginTop: 16 }}
            width="100%"
          />

          <View style={styles.attributesRow}>
            <Skeleton borderRadius={10} height={32} width={80} />
            <Skeleton borderRadius={10} height={32} width={80} />
            <Skeleton borderRadius={10} height={32} width={80} />
            <Skeleton borderRadius={10} height={32} width={80} />
          </View>

          <View style={styles.tagsRow}>
            <Skeleton borderRadius={14} height={28} width={70} />
            <Skeleton borderRadius={14} height={28} width={60} />
            <Skeleton borderRadius={14} height={28} width={80} />
            <Skeleton borderRadius={14} height={28} width={65} />
            <Skeleton borderRadius={14} height={28} width={75} />
            <Skeleton borderRadius={14} height={28} width={55} />
            <Skeleton borderRadius={14} height={28} width={70} />
            <Skeleton borderRadius={14} height={28} width={60} />
          </View>

          <Skeleton
            borderRadius={12}
            height={48}
            style={{ marginTop: 16 }}
            width="100%"
          />
        </View>

        <View style={styles.commentsSection}>
          <Skeleton
            borderRadius={4}
            height={18}
            style={{ margin: 16, marginBottom: 8 }}
            width="30%"
          />

          {[1, 2, 3].map((item) => (
            <View key={item} style={styles.commentItem}>
              <Skeleton borderRadius={18} height={36} width={36} />
              <View style={styles.commentContent}>
                <Skeleton borderRadius={4} height={14} width="30%" />
                <Skeleton
                  borderRadius={4}
                  height={40}
                  style={{ marginTop: 6 }}
                  width="80%"
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  attributesRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  commentContent: {
    flex: 1,
  },
  commentItem: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
  },
  commentsSection: {
    paddingBottom: 16,
  },
  container: {
    flex: 1,
  },
  infoSection: {
    marginBottom: 8,
    padding: 20,
  },
  locationRow: {
    marginTop: 8,
  },
  nameRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
});

export { CatDetailSkeleton };
