import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MessagesPage() {
  return (
    <View style={styles.container}>
      <Ionicons color="#FFE66D" name="text" size={48} />
      <Text style={styles.title}>消息中心</Text>
      <Text style={styles.subtitle}>即将上线</Text>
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
