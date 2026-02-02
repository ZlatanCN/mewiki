import { useRouter } from "expo-router";
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Text,
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { CatImage, CatWithStats } from "@/types/cat";
import { LikeButton } from "@/components/ui/like-button";
import { CAT_CARD_THEME, EDITABLE_ATTRIBUTE_THEME } from "@/constants/theme";
import { useCatLike } from "@/hooks/cat";
import { CAT_ATTRIBUTES_CONFIG } from "@/constants/cat-attributes";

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
  const attrTheme =
    colorScheme === "dark"
      ? EDITABLE_ATTRIBUTE_THEME.dark
      : EDITABLE_ATTRIBUTE_THEME.light;
  const coverImage = (cat.cover_images as unknown as CatImage[])?.[0];
  const aspectRatio =
    coverImage && coverImage.width && coverImage.height
      ? coverImage.width / coverImage.height
      : 1;
  const source = coverImage?.url ?? coverImage?.thumbnail_url ?? DEFAULT_IMAGE;
  const statusLabel =
    CAT_ATTRIBUTES_CONFIG.status.mapping[cat.status]?.label || cat.status;
  const breedConfig = CAT_ATTRIBUTES_CONFIG.breed.mapping[cat.breed];
  const breedColorKey = breedConfig?.colorKey || "mixedBreed";
  const breedBg = attrTheme[`${breedColorKey}Bg`];
  const breedText = attrTheme[`${breedColorKey}Text`];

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
        {/* 第一行：名字 + 品种标签 (Breed Tag) */}
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[styles.name, { color: theme.name }]}>
            {cat.name}
          </Text>
          <View style={[styles.breedTag, { backgroundColor: breedBg }]}>
            <Text style={[styles.breedText, { color: breedText }]}>
              {breedConfig?.label || "其他"}
            </Text>
          </View>
        </View>
        {/* 第二行：状态 · 地点 | 点赞 */}
        <View style={styles.metaRow}>
          <Text
            numberOfLines={1}
            style={[styles.metaText, { color: theme.location }]}
          >
            {statusLabel} · {cat.location_name || "未知地点"}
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
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    marginRight: 8,
  },
  breedTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  breedText: {
    fontSize: 12,
    fontWeight: "700",
  },
});

export { CatCard };
