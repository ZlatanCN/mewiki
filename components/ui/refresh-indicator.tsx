import { useRef, useEffect } from "react";
import { View, StyleSheet, useColorScheme } from "react-native";
import LottieView from "lottie-react-native";

type RefreshIndicatorProps = {
  refreshing: boolean;
};

const RefreshIndicator = ({ refreshing }: RefreshIndicatorProps) => {
  const animationRef = useRef<LottieView>(null);
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (refreshing && animationRef.current) {
      animationRef.current.play();
    }
  }, [refreshing]);

  return (
    <View style={styles.container}>
      <LottieView
        autoPlay={false}
        loop={true}
        ref={animationRef}
        source={
          colorScheme === "dark"
            ? require("@/assets/animations/paw-dark.json")
            : require("@/assets/animations/paw-light.json")
        }
        style={styles.lottie}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  lottie: {
    width: 60,
    height: 60,
  },
});

export { RefreshIndicator };
