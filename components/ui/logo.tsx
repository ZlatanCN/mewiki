import { View, ViewStyle } from "react-native";
import { Image } from "expo-image";

type LogoProps = {
  size?: number;
  style?: ViewStyle;
  rounded?: "xs" | "sm" | "md" | "lg" | "xl";
};

const LOGO_ICON = require("../../assets/images/adaptive-icon.png");

const RADIUS_MAP = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 32,
} as const;

const Logo = ({ size = 80, style, rounded }: LogoProps) => {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: rounded ? RADIUS_MAP[rounded] : 0,
        },
        style,
      ]}
    >
      <Image
        contentFit="contain"
        source={LOGO_ICON}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: rounded ? RADIUS_MAP[rounded] : 0,
        }}
      />
    </View>
  );
};

export { Logo };
