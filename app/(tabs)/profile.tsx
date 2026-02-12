import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useLogout } from "@/hooks/auth/use-logout";
import { PROFILE_THEME } from "@/constants/theme";
import { MenuItem } from "@/components/ui";
import { useUser } from "@/hooks/auth";

const ProfilePage = () => {
  const { mutate: logout } = useLogout();
  const { data: user } = useUser();
  const colorScheme = useColorScheme();
  const colors =
    colorScheme === "dark" ? PROFILE_THEME.dark : PROFILE_THEME.light;

  const handleLogout = () => {
    Alert.alert("退出登录", "确定要退出登录吗？", [
      { text: "取消", style: "cancel" },
      { text: "确定", onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: colors.container }]}
    >
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <View
          style={[
            styles.avatarContainer,
            {
              borderColor: colors.iconHighlight + "20",
              backgroundColor: colors.avatarBg,
              shadowColor: colors.shadow,
            },
          ]}
        >
          {user?.avatar_url ? (
            <Image
              contentFit="cover"
              source={user?.avatar_url}
              style={styles.avatar}
              transition={300} // 增加加载过渡动画
            />
          ) : (
            <Ionicons color={colors.iconHighlight} name="paw" size={40} />
          )}
        </View>
        <Text style={[styles.username, { color: colors.title }]}>
          {user?.name || "Mewiki 用户"}
        </Text>
        <Text style={[styles.userEmail, { color: colors.subtitle }]}>
          欢迎来到猫咪保护社区
        </Text>
      </View>

      {/*<View style={styles.section}>*/}
      {/*  <MenuItem icon="edit" title="编辑资料" onPress={() => {}} />*/}
      {/*  <MenuItem icon="favorite-outline" title="我的收藏" onPress={() => {}} />*/}
      {/*  <MenuItem isLast icon="history" title="历史记录" onPress={() => {}} />*/}
      {/*</View>*/}

      {/*<View style={styles.section}>*/}
      {/*  <MenuItem icon="settings" title="通用设置" onPress={() => {}} />*/}
      {/*  <MenuItem*/}
      {/*    isLast*/}
      {/*    icon="help-outline"*/}
      {/*    title="帮助与反馈"*/}
      {/*    onPress={() => {}}*/}
      {/*  />*/}
      {/*</View>*/}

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
        <Text style={[styles.versionText, { color: colors.subtitle + "60" }]}>
          Version 1.0.0 (Beta)
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 50,
    height: "100%",
    width: "100%",
  },
  avatarContainer: {
    alignItems: "center",
    borderRadius: 50,
    borderWidth: 8,
    elevation: 2,
    height: 100,
    justifyContent: "center",
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    width: 100,
  },
  container: {
    flex: 1,
  },
  footer: {
    alignItems: "center",
    marginBottom: 20,
    paddingVertical: 32,
  },
  header: {
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: 32,
    paddingTop: 60,
  },
  section: {
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 20,
    overflow: "hidden",
  },
  userEmail: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 4,
  },
  username: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 16,
  },
  versionText: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default ProfilePage;
