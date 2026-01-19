import { Tabs } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

const TabLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        headerShown: false,
        tabBarPosition: "bottom",
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "发现",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons color={color} name="explore" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "地图",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons color={color} name="map" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "消息",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons color={color} name="message" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "我的",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons color={color} name="person" size={size} />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
