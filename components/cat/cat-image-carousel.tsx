import {
  Dimensions,
  StyleSheet,
  View,
  Text,
  useColorScheme,
} from "react-native";
import { useRef, useState } from "react";
import { NativeSyntheticEvent } from "react-native/Libraries/Types/CoreEventTypes";
import { NativeScrollEvent } from "react-native/Libraries/Components/ScrollView/ScrollView";
import { Image } from "expo-image";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { CatImage } from "@/types/cat";
import { CAT_IMAGE_CAROUSEL_THEME } from "@/constants/theme";

type CatImageCarouselProps = {
  images: CatImage[];
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CatImageCarousel = ({ images }: CatImageCarouselProps) => {
  const colorScheme = useColorScheme();
  const flashListRef = useRef<FlashListRef<CatImage>>(null);
  const [state, setState] = useState({
    currentIndex: 0,
  });

  const theme =
    colorScheme === "dark"
      ? CAT_IMAGE_CAROUSEL_THEME.dark
      : CAT_IMAGE_CAROUSEL_THEME.light;

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setState((prevState) => ({ ...prevState, currentIndex: newIndex }));
  };

  return (
    <View style={styles.container}>
      <FlashList
        horizontal
        pagingEnabled
        data={images}
        keyExtractor={(item) => item.id}
        ref={flashListRef}
        renderItem={({ item }) => (
          <Image contentFit={"cover"} source={item.url} style={styles.image} />
        )}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      />

      {images.length > 1 && (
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
      )}

      <View
        style={[
          styles.indexTextContainer,
          { backgroundColor: theme.indexTextBackground },
        ]}
      >
        <Text style={[styles.indexText, { color: theme.indexTextColor }]}>
          {state.currentIndex + 1} / {images.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.33,
    position: "relative",
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.33,
  },
  indicatorContainer: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  indexTextContainer: {
    position: "absolute",
    bottom: 12,
    right: 16,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  indexText: {
    fontSize: 12,
  },
});

export { CatImageCarousel };
