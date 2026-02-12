import { Text, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MapPage() {
  return (
    <View style={styles.container}>
      <Ionicons color="#4ECDC4" name="map" size={48} />
      <Text style={styles.title}>地图功能</Text>
      <Text style={styles.subtitle}>即将上线</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#FFF8F3",
    flex: 1,
    justifyContent: "center",
  },
  subtitle: {
    color: "#636E72",
    fontSize: 14,
    marginTop: 4,
  },
  title: {
    color: "#2D3436",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 16,
  },
});
