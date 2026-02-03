import { Ionicons } from "@expo/vector-icons";
import { Enums } from "@/types/database.types";

// --- 1. 定义底层常量数据 ---

const GENDERS: {
  label: string;
  value: Enums<"cat_gender">;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: string;
}[] = [
  { label: "弟弟", value: "male", icon: "male", colorKey: "male" },
  { label: "妹妹", value: "female", icon: "female", colorKey: "female" },
  { label: "未知", value: "unknown", icon: "help-circle", colorKey: "neutral" },
] as const;

const NEUTERED: {
  label: string;
  value: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: string;
}[] = [
  {
    label: "已绝育",
    value: true,
    icon: "shield-checkmark",
    colorKey: "neutral",
  },
  {
    label: "未绝育",
    value: false,
    icon: "alert-circle",
    colorKey: "unneutered",
  },
] as const;

const STATUS: {
  label: string;
  value: Enums<"cat_status">;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: string;
}[] = [
  { label: "在校", value: "campus", icon: "home", colorKey: "campus" },
  { label: "预约", value: "reserved", icon: "time", colorKey: "reserved" },
  { label: "毕业", value: "graduated", icon: "school", colorKey: "graduated" },
  {
    label: "喵星",
    value: "deceased",
    icon: "heart-dislike",
    colorKey: "deceased",
  },
] as const;

// BREEDS 的 value 与 colorKey 保持完全一致
const BREEDS: {
  label: string;
  value: Enums<"cat_breed">;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: string;
}[] = [
  { label: "狸花", value: "dragonLi", icon: "paw", colorKey: "dragonLi" },
  { label: "橘猫", value: "gingerTabby", icon: "paw", colorKey: "gingerTabby" },
  { label: "奶牛", value: "tuxedoCat", icon: "paw", colorKey: "tuxedoCat" },
  { label: "三花", value: "calicoCat", icon: "paw", colorKey: "calicoCat" },
  {
    label: "玳瑁",
    value: "tortoiseshellCat",
    icon: "paw",
    colorKey: "tortoiseshellCat",
  },
  { label: "白猫", value: "pureWhite", icon: "paw", colorKey: "pureWhite" },
  { label: "黑猫", value: "pureBlack", icon: "paw", colorKey: "pureBlack" },
  {
    label: "狮子",
    value: "shandongLion",
    icon: "paw",
    colorKey: "shandongLion",
  },
  {
    label: "玄猫",
    value: "auspiciousBlack",
    icon: "paw",
    colorKey: "auspiciousBlack",
  },
  {
    label: "简州",
    value: "jianzhouQuadEar",
    icon: "paw",
    colorKey: "jianzhouQuadEar",
  },
  { label: "黄狸", value: "yellowTabby", icon: "paw", colorKey: "yellowTabby" },
  { label: "其他", value: "mixedBreed", icon: "paw", colorKey: "mixedBreed" },
] as const;

// --- 2. 类型定义 ---

type AttributeField = "gender" | "is_neutered" | "status" | "breed";

type ColorKey =
  | "male"
  | "female"
  | "neutral"
  | "unneutered"
  | "campus"
  | "reserved"
  | "graduated"
  | "deceased"
  | "dragonLi"
  | "gingerTabby"
  | "tuxedoCat"
  | "calicoCat"
  | "tortoiseshellCat"
  | "pureWhite"
  | "pureBlack"
  | "shandongLion"
  | "auspiciousBlack"
  | "jianzhouQuadEar"
  | "yellowTabby"
  | "mixedBreed";

type MappingItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: ColorKey;
};

type OptionItem = {
  label: string;
  value: string | boolean;
  icon: keyof typeof Ionicons.glyphMap;
};

type Config = {
  title: string;
  dbField: string;
  mapping: Record<string, MappingItem>;
  options: OptionItem[];
};

// --- 3. 配置生成函数 ---

const createConfig = (
  title: string,
  dbField: string,
  data: readonly any[],
): Config => ({
  title,
  dbField,
  mapping: data.reduce((acc, curr) => {
    acc[String(curr.value)] = {
      label: curr.label,
      icon: curr.icon,
      colorKey: curr.colorKey,
    };
    return acc;
  }, {}),
  options: data.map((item) => ({
    label: item.label,
    value: item.value,
    icon: item.icon,
  })),
});

// --- 4. 汇总配置 ---

const CAT_ATTRIBUTES_CONFIG: Record<AttributeField, Config> = {
  gender: createConfig("修改性别", "gender", GENDERS),
  is_neutered: createConfig("修改绝育状态", "is_neutered", NEUTERED),
  status: createConfig("修改状态", "status", STATUS),
  breed: createConfig("修改品种", "breed", BREEDS),
};

// --- 5. 统一底部导出 ---

export {
  CAT_ATTRIBUTES_CONFIG,
  GENDERS,
  NEUTERED,
  STATUS,
  BREEDS,
  AttributeField,
  ColorKey,
  Config,
};
