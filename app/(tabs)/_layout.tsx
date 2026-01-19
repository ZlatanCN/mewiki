import { Tabs } from "expo-router";
import { useColorScheme, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const TabLayout = () => {
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#FF6B6B",
        tabBarInactiveTintColor: colorScheme === "dark" ? "#666666" : "#999999",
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
