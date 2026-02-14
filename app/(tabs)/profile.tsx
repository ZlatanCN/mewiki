import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  TouchableOpacity,
} from "react-native";
import { useState } from "react";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import {
  AvatarUploadModal,
  LogoutConfirmModal,
  ThemePickerModal,
} from "@/components/user";
import { useThemeStore } from "@/stores";
import { PROFILE_THEME } from "@/constants/theme";
import { MenuItem } from "@/components/ui";
import { useUser } from "@/hooks/user";

const ProfilePage = () => {
  const { data: user } = useUser();
  const colorScheme = useColorScheme();
  const theme = useThemeStore((state) => state.theme);
  const [state, setState] = useState({
    isAvatarModalVisible: false,
    isThemeModalVisible: false,
    isLogoutModalVisible: false,
  });

  const themeLabelMap = { system: "系统", light: "浅色", dark: "深色" };
  const colors =
    colorScheme === "dark" ? PROFILE_THEME.dark : PROFILE_THEME.light;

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
            onPress={() =>
              setState((prevState) => ({
                ...prevState,
                isAvatarModalVisible: true,
              }))
            }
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
          icon="color-palette"
          subtitle={themeLabelMap[theme]}
          title="外观"
          onPress={() =>
            setState((prevState) => ({
              ...prevState,
              isThemeModalVisible: true,
            }))
          }
        />
      </View>

      <View style={styles.section}>
        <MenuItem
          destructive
          isLast
          icon="log-out"
          title="退出登录"
          onPress={() =>
            setState((prevState) => ({
              ...prevState,
              isLogoutModalVisible: true,
            }))
          }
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
        visible={state.isAvatarModalVisible}
        onClose={() =>
          setState((prevState) => ({
            ...prevState,
            isAvatarModalVisible: false,
          }))
        }
      />
      <LogoutConfirmModal
        visible={state.isLogoutModalVisible}
        onClose={() =>
          setState((prevState) => ({
            ...prevState,
            isLogoutModalVisible: false,
          }))
        }
      />
      <ThemePickerModal
        visible={state.isThemeModalVisible}
        onClose={() =>
          setState((prevState) => ({
            ...prevState,
            isThemeModalVisible: false,
          }))
        }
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

    paddingVertical: 44,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  section: {
    borderRadius: 24,

    marginHorizontal: 20,
    marginTop: 24,
    overflow: "hidden",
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
