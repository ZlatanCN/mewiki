import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "expo-sqlite/kv-store";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/auth-context";

export default function ProfilePage() {
  const router = useRouter();
  const { setIsAuthenticated } = useAuth();

  const handleLogout = () => {
    Alert.alert("退出登录", "确定要退出登录吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "确定",
        onPress: async () => {
          setIsAuthenticated(false);
          const keys = await AsyncStorage.getAllKeys();
          const supabaseKeys = keys.filter((k) => k.startsWith("supabase."));
          await AsyncStorage.multiRemove(supabaseKeys);
          await supabase.auth.signOut();
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons color="#FF6B6B" name="account-circle" size={64} />
        <Text style={styles.username}>Mewiki 用户</Text>
      </View>

      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons color="#636E72" name="edit" size={24} />
          <Text style={styles.menuText}>编辑资料</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons color="#636E72" name="favorite" size={24} />
          <Text style={styles.menuText}>我的收藏</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons color="#636E72" name="history" size={24} />
          <Text style={styles.menuText}>历史记录</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons color="#636E72" name="settings" size={24} />
          <Text style={styles.menuText}>设置</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.6}
          style={[styles.menuItem, styles.logoutItem]}
          onPress={handleLogout}
        >
          <MaterialIcons color="#E17055" name="logout" size={24} />
          <Text style={[styles.menuText, styles.logoutText]}>退出登录</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F3",
  },
  header: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: "#fff",
  },
  username: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2D3436",
    marginTop: 12,
  },
  menu: {
    padding: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuText: {
    fontSize: 16,
    color: "#2D3436",
    marginLeft: 16,
  },
  logoutItem: {
    backgroundColor: "#fff",
    borderColor: "#E17055",
    borderWidth: 1,
  },
  logoutText: {
    color: "#E17055",
  },
});
