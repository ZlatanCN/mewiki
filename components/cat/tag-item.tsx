import { View, StyleSheet, Text, useColorScheme } from "react-native";
import { TAG_ITEM_THEME } from "@/constants/theme";
import { Tag } from "@/types/tag";

type TagItemProps = {
  tag: Tag;
};

const TagItem = ({ tag }: TagItemProps) => {
  const colorScheme = useColorScheme();

  const theme =
    colorScheme === "dark" ? TAG_ITEM_THEME.dark : TAG_ITEM_THEME.light;

  return (
    <View style={[styles.tag, { backgroundColor: tag.color + theme.opacity }]}>
      <Text style={[styles.tagText, { color: tag.color }]}>{tag.name}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export { TagItem };
