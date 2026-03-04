import { StyleProp, View, ViewStyle } from "react-native";
import { Image } from "expo-image";

type LogoProps = {
  size?: number;
  style?: StyleProp<ViewStyle>;
  rounded?: keyof typeof RADIUS_MAP;
};

const LOGO_ICON = require("../../assets/images/adaptive-icon.webp");

const RADIUS_MAP = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 32,
} as const;

const Logo = ({ size = 80, style, rounded }: LogoProps) => {
  const radius = rounded ? RADIUS_MAP[rounded] : 0;

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius,
          overflow: radius ? "hidden" : "visible",
        },
        style,
      ]}
    >
      <Image
        accessibilityLabel={"logo"}
        contentFit="contain"
        source={LOGO_ICON}
        style={{ width: "100%", height: "100%" }}
        transition={300}
      />
    </View>
  );
};

export { Logo };
