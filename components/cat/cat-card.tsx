import { useRouter } from "expo-router";
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Text,
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { StatusBadge } from "./status-badge";
import { CatImage, CatWithStats } from "@/types/cat";
import { LikeButton } from "@/components/ui/like-button";
import { CAT_CARD_THEME } from "@/constants/theme";
import { useCatLike } from "@/hooks/cat";

const DEFAULT_IMAGE = require("@/assets/images/icon.png");

type CatCardProps = {
  cat: CatWithStats;
};

const CatCard = ({ cat }: CatCardProps) => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const toggleLikeMutation = useCatLike(cat.id);

  const theme =
    colorScheme === "dark" ? CAT_CARD_THEME.dark : CAT_CARD_THEME.light;
  const coverImage = (cat.cover_images as unknown as CatImage[])?.[0];
  const aspectRatio =
    coverImage && coverImage.width && coverImage.height
      ? coverImage.width / coverImage.height
      : 1;
  const source = coverImage?.url ?? coverImage?.thumbnail_url ?? DEFAULT_IMAGE;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={() => router.push(`/cat/${cat.id}`)}
    >
      <Image
        contentFit={"cover"}
        recyclingKey={cat.id}
        source={source}
        style={[styles.image, { aspectRatio }]}
        transition={300}
      />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: theme.name }]}>{cat.name}</Text>
          <StatusBadge size="small" status={cat.status} />
        </View>
        <View style={styles.locationRow}>
          <Text
            numberOfLines={1}
            style={[styles.locationText, { color: theme.location }]}
          >
            {cat.location_name}
          </Text>
          <LikeButton
            count={cat.likes_count}
            liked={cat.is_liked}
            onToggle={() => {
              if (toggleLikeMutation.isPending) {
                return;
              }
              toggleLikeMutation.mutate();
            }}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 4,
    borderRadius: 16,
    overflow: "hidden",
  },
  image: {
    width: "100%",
  },
  info: {
    padding: 12,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    marginRight: 8,
  },
});

export { CatCard };
