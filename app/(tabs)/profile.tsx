import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { supabase } from "../../utils/supabase";

export default function ProfilePage() {
  const handleLogout = async () => {
    Alert.alert("退出登录", "确定要退出登录吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "确定",
        onPress: async () => {
          await supabase.auth.signOut();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons name="account-circle" size={64} color="#FF6B6B" />
        <Text style={styles.username}>Mewiki 用户</Text>
      </View>

      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="edit" size={24} color="#636E72" />
          <Text style={styles.menuText}>编辑资料</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="favorite" size={24} color="#636E72" />
          <Text style={styles.menuText}>我的收藏</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="history" size={24} color="#636E72" />
          <Text style={styles.menuText}>历史记录</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="settings" size={24} color="#636E72" />
          <Text style={styles.menuText}>设置</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, styles.logoutItem]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={24} color="#E17055" />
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
