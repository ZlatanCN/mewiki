import {
  Dimensions,
  StyleSheet,
  View,
  Text,
  useColorScheme,
  Animated,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { NativeSyntheticEvent } from "react-native/Libraries/Types/CoreEventTypes";
import { NativeScrollEvent } from "react-native/Libraries/Components/ScrollView/ScrollView";
import { Image } from "expo-image";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CatImage } from "@/types/cat";
import { CAT_IMAGE_CAROUSEL_THEME } from "@/constants/theme";

type CatImageCarouselProps = {
  images: CatImage[];
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HIDE_DELAY = 3000;

const CatImageCarousel = ({ images }: CatImageCarouselProps) => {
  const colorScheme = useColorScheme();
  const flashListRef = useRef<FlashListRef<CatImage>>(null);
  const opacity = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const [state, setState] = useState({
    currentIndex: 0,
  });

  const theme =
    colorScheme === "dark"
      ? CAT_IMAGE_CAROUSEL_THEME.dark
      : CAT_IMAGE_CAROUSEL_THEME.light;

  const handleScrollBeginDrag = () => {
    // 手指按下开始拖拽时，立即显示并中断隐藏计时
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setState((prevState) => ({ ...prevState, currentIndex: newIndex }));

    // 立即显示
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    // 清除旧计时器并开启新计时器
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, HIDE_DELAY);
  };

  useEffect(() => {
    // 立即显示
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    // 清除旧计时器并开启新计时器
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, HIDE_DELAY);

    return () => {
      timerRef.current && clearTimeout(timerRef.current);
    };
  }, []);

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <FlashList
        horizontal
        pagingEnabled
        data={images}
        keyExtractor={(item) => item.id}
        ref={flashListRef}
        renderItem={({ item }) => (
          <Image
            contentFit="cover"
            placeholder="LEHV6nWB2yk8pyo0adR*.7kCMdnj"
            source={item.url}
            style={styles.image}
            transition={300}
            onError={(error) => {
              console.error("Image load failed:", error);
            }}
          />
        )}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollBeginDrag={handleScrollBeginDrag}
      />

      <Animated.View
        pointerEvents="none"
        style={[styles.controlsLayer, { opacity }]}
      >
        {images.length > 1 && (
          <>
            <View style={styles.indicatorContainer}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    {
                      backgroundColor:
                        index === state.currentIndex
                          ? theme.indicatorActive
                          : theme.indicator,
                    },
                  ]}
                />
              ))}
            </View>
            <View
              style={[
                styles.indexTextContainer,
                {
                  backgroundColor: theme.indexTextBackground,
                  top: Math.max(insets.top, 16),
                },
              ]}
            >
              <Text style={[styles.indexText, { color: theme.indexTextColor }]}>
                {state.currentIndex + 1} / {images.length}
              </Text>
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: SCREEN_WIDTH * 1.33,
    width: SCREEN_WIDTH,
    // position: "relative",
  },
  controlsLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    height: SCREEN_WIDTH * 1.33,
    width: SCREEN_WIDTH,
  },
  indexText: {
    fontSize: 12,
  },
  indexTextContainer: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    position: "absolute",
    right: 16,
    top: 12,
  },
  indicator: {
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  indicatorContainer: {
    bottom: 12,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
  },
});

export { CatImageCarousel };
