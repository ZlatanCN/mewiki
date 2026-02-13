import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  useColorScheme,
  TouchableOpacity,
} from "react-native";
import { useState } from "react";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { AvatarUploadModal } from "@/components/user";
import { useLogout } from "@/hooks/auth/use-logout";
import { PROFILE_THEME } from "@/constants/theme";
import { MenuItem } from "@/components/ui";
import { useUser } from "@/hooks/user";

const ProfilePage = () => {
  const { mutate: logout } = useLogout();
  const { data: user } = useUser();
  const colorScheme = useColorScheme();
  const colors =
    colorScheme === "dark" ? PROFILE_THEME.dark : PROFILE_THEME.light;

  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleLogout = () => {
    Alert.alert("退出登录", "确定要退出登录吗？", [
      { text: "取消", style: "cancel" },
      { text: "确定", onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: colors.container }]}
    >
      <View style={styles.headerWrapper}>
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.headerBg,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.avatarContainer,
              {
                borderColor: colors.iconHighlight + "20",
                backgroundColor: colors.avatarBg,
              },
            ]}
            onPress={() => setIsModalVisible(true)}
          >
            {user?.avatar_url ? (
              <Image
                contentFit="cover"
                source={user?.avatar_url}
                style={styles.avatar}
                transition={300}
              />
            ) : (
              <Ionicons color={colors.iconHighlight} name="paw" size={44} />
            )}

            <View
              style={[
                styles.editIconContainer,
                { backgroundColor: colors.iconHighlight },
              ]}
            >
              <Ionicons color={colors.cameraIcon} name="camera" size={14} />
            </View>
          </TouchableOpacity>

          <Text style={[styles.username, { color: colors.title }]}>
            {user?.name || "Mewiki 用户"}
          </Text>

          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            欢迎来到猫咪保护社区
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <MenuItem
          destructive
          isLast
          icon="log-out"
          title="退出登录"
          onPress={handleLogout}
        />
      </View>

      <View style={styles.footer}>
        <Text
          style={[styles.versionText, { color: colors.versionText + "60" }]}
        >
          Version 1.0.0 (Beta)
        </Text>
      </View>

      <AvatarUploadModal
        defaultAvatarUrl={user?.avatar_url}
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 60,
    height: "100%",
    width: "100%",
  },
  avatarContainer: {
    alignItems: "center",
    borderRadius: 60,
    borderWidth: 8,
    elevation: 4,
    height: 120,
    justifyContent: "center",
    width: 120,
  },
  container: {
    flex: 1,
  },
  editIconContainer: {
    alignItems: "center",
    borderRadius: 15,
    bottom: 0,
    elevation: 6,
    height: 30,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    width: 30,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  headerWrapper: {
    marginBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 90,
  },
  profileCard: {
    alignItems: "center",
    borderRadius: 32,
    elevation: 8,
    paddingVertical: 44,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  section: {
    borderRadius: 24,
    elevation: 4,
    marginHorizontal: 20,
    marginTop: 24,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 8,
    opacity: 0.9,
  },
  username: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.4,
    marginTop: 24,
  },
  versionText: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default ProfilePage;
