import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { LikeButton } from "@/components/ui/like-button";

export default function HomePage() {
  const [dbData, setDbData] = useState({ count: 10, liked: false });

  const handleToggle = async (nextLiked: boolean) => {
    // 模拟网络延迟，这样你能看清“乐观更新”和“真实更新”的过程
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // 3. 更新父组件的真实状态
    setDbData((prevState) => {
      if (prevState.liked === nextLiked) {
        return prevState;
      }

      return {
        liked: nextLiked,
        count: nextLiked ? dbData.count + 1 : dbData.count - 1,
      };
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons color="#FF6B6B" name="pets" size={32} />
        <Text style={styles.title}>欢迎来到 Mewiki</Text>
        <Text style={styles.subtitle}>开始记录校园猫咪的故事</Text>
      </View>

      <LikeButton
        count={dbData.count}
        liked={dbData.liked}
        onToggle={handleToggle}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🐾 发现猫咪</Text>
        <Text style={styles.cardDescription}>
          记录校园里的每一只猫咪，建立属于你们的猫咪档案
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📍 位置追踪</Text>
        <Text style={styles.cardDescription}>
          标记猫咪常出没的地点，让更多同学找到它们
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>💬 互动社区</Text>
        <Text style={styles.cardDescription}>
          分享猫咪照片，记录它们的日常生活
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F3",
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2D3436",
    marginTop: 8,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#636E72",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: "#636E72",
    lineHeight: 20,
  },
});
