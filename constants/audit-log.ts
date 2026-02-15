import { Ionicons } from "@expo/vector-icons";
import type { AuditAction, AuditField } from "@/types/audit";

const ACTIONS: {
  label: string;
  value: AuditAction;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: string;
}[] = [
  { label: "新增", value: "create", icon: "add-circle", colorKey: "create" },
  { label: "修改", value: "update", icon: "create", colorKey: "update" },
  { label: "删除", value: "delete", icon: "trash", colorKey: "delete" },
] as const;

const FIELDS: {
  label: string;
  value: AuditField;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { label: "名字", value: "name", icon: "text" },
  { label: "位置", value: "location", icon: "location" },
  { label: "描述", value: "description", icon: "document-text" },
  { label: "状态", value: "status", icon: "flag" },
  { label: "品种", value: "breed", icon: "paw" },
  { label: "性别", value: "gender", icon: "male" },
  { label: "绝育状态", value: "neutered", icon: "shield-checkmark" },
  { label: "标签", value: "tag", icon: "pricetag" },
] as const;

type ActionColorKey = "create" | "update" | "delete";

type FieldMappingItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type ActionMappingItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: ActionColorKey;
};

type FieldConfig = {
  title: string;
  dbField: string;
  mapping: Record<AuditField, FieldMappingItem>;
};

type ActionConfig = {
  title: string;
  mapping: Record<AuditAction, ActionMappingItem>;
};

const createFieldConfig = (
  title: string,
  dbField: string,
  data: typeof FIELDS,
): FieldConfig => ({
  title,
  dbField,
  mapping: data.reduce(
    (acc, curr) => {
      acc[curr.value] = { label: curr.label, icon: curr.icon };
      return acc;
    },
    {} as Record<AuditField, FieldMappingItem>,
  ),
});

const createActionConfig = (
  title: string,
  data: typeof ACTIONS,
): ActionConfig => ({
  title,
  mapping: data.reduce(
    (acc, curr) => {
      acc[curr.value] = {
        label: curr.label,
        icon: curr.icon,
        colorKey: curr.colorKey as ActionColorKey,
      };
      return acc;
    },
    {} as Record<AuditAction, ActionMappingItem>,
  ),
});

const AUDIT_CONFIG = {
  action: createActionConfig("操作类型", ACTIONS),
  field: createFieldConfig("字段", "field", FIELDS),
};

export { AUDIT_CONFIG, ACTIONS, FIELDS, ActionColorKey };
