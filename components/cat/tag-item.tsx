import {
  View,
  StyleSheet,
  Text,
  useColorScheme,
  TouchableOpacity,
  Animated,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics";
import { TAG_ITEM_THEME } from "@/constants/theme";
import { Tag } from "@/types/tag";

const ADD_TAG_BUTTON_ID = "添加标签";

type TagItemProps = {
  tag: Tag;
  isEditing?: boolean;
  onDelete?: (tagId: string) => void;
  onLongPress?: () => void;
  onPress?: () => void;
};

const TagItem = ({
  tag,
  isEditing = false,
  onDelete,
  onLongPress,
  onPress,
}: TagItemProps) => {
  const colorScheme = useColorScheme();
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  const theme =
    colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light;
  const isAddTagButton = tag.id === ADD_TAG_BUTTON_ID;
  const shakeInterpolate = shakeAnimation.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-2deg", "2deg"],
  });

  const handleLongPress = async () => {
    if (!isAddTagButton && onLongPress) {
      Keyboard.dismiss();
      await impactAsync(ImpactFeedbackStyle.Light);
      onLongPress();
    }
  };

  const handleDelete = () => {
    if (onDelete && !isAddTagButton) {
      onDelete(tag.id);
    }
  };

  useEffect(() => {
    if (isEditing && !isAddTagButton) {
      // 开始颤动动画
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnimation, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: -1,
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      // 停止动画并重置
      shakeAnimation.setValue(0);
    }
  }, [isEditing, isAddTagButton, shakeAnimation]);

  return (
    <Animated.View
      style={{
        transform: [
          { rotate: isEditing && !isAddTagButton ? shakeInterpolate : "0deg" },
        ],
      }}
    >
      <TouchableOpacity
        activeOpacity={isAddTagButton ? 0.7 : 1}
        delayLongPress={500}
        onLongPress={handleLongPress}
        onPress={() => {
          Keyboard.dismiss();
          if (onPress) {
            onPress();
          }
        }}
      >
        <View
          style={[styles.tag, { backgroundColor: tag.color + theme.opacity }]}
        >
          <Text style={[styles.tagText, { color: tag.color }]}>{tag.name}</Text>
          {isEditing && !isAddTagButton && (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={styles.deleteButton}
              onPress={handleDelete}
            >
              <View
                style={[
                  styles.deleteIconContainer,
                  {
                    backgroundColor: theme.deleteIconBackground,
                    shadowColor: theme.deleteIconShadow,
                  },
                ]}
              >
                <Ionicons color={theme.deleteIcon} name="close" size={10} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  deleteButton: {
    position: "absolute",
    top: -6,
    right: -6,
    zIndex: 1,
  },
  deleteIconContainer: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
    elevation: 2,
  },
});

export { TagItem };
