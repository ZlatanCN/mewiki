import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/contexts";

const TabLayout = () => {
  const { theme } = useTheme();
  const tabsTheme = theme.tabs;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: tabsTheme.active,
        tabBarInactiveTintColor: tabsTheme.inactive,
        tabBarStyle: {
          backgroundColor: tabsTheme.background,
          borderTopColor: tabsTheme.border,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "发现",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              color={color}
              name={focused ? "compass" : "compass-outline"}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "地图",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              color={color}
              name={focused ? "map" : "map-outline"}
              size={24}
            />
          ),
          href: null,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "消息",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              color={color}
              name={focused ? "chatbubble" : "chatbubble-outline"}
              size={24}
            />
          ),
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "我的",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              color={color}
              name={focused ? "person" : "person-outline"}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
