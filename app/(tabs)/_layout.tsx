import { Tabs } from "expo-router";
import { useColorScheme, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TABS_THEME } from "@/constants/theme";

const TabLayout = () => {
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();

  const theme = colorScheme === "dark" ? TABS_THEME.dark : TABS_THEME.light;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: theme.active,
        tabBarInactiveTintColor: theme.inactive,
        tabBarStyle: {
          backgroundColor: theme.background,
          borderTopColor: theme.border,
        },
        tabBarPosition: width < 600 ? "bottom" : "left",
        tabBarVariant: width < 600 ? "uikit" : "material",
        tabBarLabelPosition: "below-icon",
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
