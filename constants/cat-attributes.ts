import { Ionicons } from "@expo/vector-icons";

type AttributeField = "gender" | "is_neutered" | "status";
type Config = {
  title: string;
  dbField: AttributeField;
  mapping: Record<
    string,
    {
      label: string;
      icon: keyof typeof Ionicons.glyphMap;
      colorKey:
        | "male"
        | "female"
        | "neutral"
        | "unneutered"
        | "campus"
        | "reserved"
        | "graduated"
        | "deceased";
    }
  >;
  options: { label: string; value: string | boolean; icon: string }[];
};

const CAT_ATTRIBUTES_CONFIG: Record<AttributeField, Config> = {
  gender: {
    title: "修改性别",
    dbField: "gender",
    mapping: {
      male: { label: "弟弟", icon: "male", colorKey: "male" },
      female: { label: "妹妹", icon: "female", colorKey: "female" },
      unknown: { label: "未知", icon: "help-circle", colorKey: "neutral" },
    },
    options: [
      { label: "弟弟", value: "male", icon: "male" },
      { label: "妹妹", value: "female", icon: "female" },
      { label: "未知", value: "unknown", icon: "help-circle" },
    ],
  },
  is_neutered: {
    title: "修改绝育状态",
    dbField: "is_neutered",
    mapping: {
      true: { label: "已绝育", icon: "shield-checkmark", colorKey: "neutral" },
      false: { label: "未绝育", icon: "alert-circle", colorKey: "unneutered" },
    },
    options: [
      { label: "已绝育", value: true, icon: "shield-checkmark" },
      { label: "未绝育", value: false, icon: "alert-circle" },
    ],
  },
  status: {
    title: "修改状态",
    dbField: "status",
    mapping: {
      campus: { label: "在校", icon: "home", colorKey: "campus" },
      reserved: { label: "预约", icon: "time", colorKey: "reserved" },
      graduated: { label: "毕业", icon: "school", colorKey: "graduated" },
      deceased: { label: "喵星", icon: "heart-dislike", colorKey: "deceased" },
    },
    options: [
      { label: "在校", value: "campus", icon: "home" },
      { label: "预约", value: "reserved", icon: "time" },
      { label: "毕业", value: "graduated", icon: "school" },
      { label: "喵星", value: "deceased", icon: "heart-dislike" },
    ],
  },
} as const;

export { CAT_ATTRIBUTES_CONFIG, AttributeField };
