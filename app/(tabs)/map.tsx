import { Text, StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { CatImageCarousel } from "@/components/cat/cat-image-carousel";
import { MOCK_CATS, MOCK_COMMENTS } from "@/data/mock";
import { CommentItem } from "@/components/comment/comment-item";

export default function MapPage() {
  return (
    <View style={styles.container}>
      <MaterialIcons color="#4ECDC4" name="map" size={48} />
      <Text style={styles.title}>地图功能</Text>
      <Text style={styles.subtitle}>即将上线</Text>
      <CatImageCarousel images={MOCK_CATS[0].cover_images} />
      <CommentItem
        comment={MOCK_COMMENTS[0]}
        onLike={() => {}}
        onReply={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF8F3",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2D3436",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: "#636E72",
    marginTop: 4,
  },
});
