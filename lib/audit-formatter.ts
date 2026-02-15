import { AUDIT_CONFIG } from "@/constants/audit-log";
import { CAT_ATTRIBUTES_CONFIG } from "@/constants/cat-attributes";
import type { AuditAction, AuditField, AuditLog } from "@/types/audit";

const formatAuditField = (field: AuditField): string => {
  return AUDIT_CONFIG.field.mapping[field]?.label || field;
};

const formatAuditValue = (field: string, value: string | null): string => {
  if (value === null || value === undefined) {
    return "";
  }

  if (field === "neutered") {
    return value === "true" ? "已绝育" : "未绝育";
  }

  const configKey = field === "neutered" ? "is_neutered" : field;
  if (
    configKey &&
    CAT_ATTRIBUTES_CONFIG[configKey as keyof typeof CAT_ATTRIBUTES_CONFIG]
  ) {
    const config =
      CAT_ATTRIBUTES_CONFIG[configKey as keyof typeof CAT_ATTRIBUTES_CONFIG];
    const mapped = config.mapping[value];
    if (mapped) {
      return mapped.label;
    }
  }

  return value;
};

const formatAuditAction = (action: AuditAction): string => {
  return AUDIT_CONFIG.action.mapping[action]?.label || action;
};

const formatAuditSummary = (log: AuditLog): string => {
  const { action, field, old_value, new_value } = log;
  const fieldLabel = formatAuditField(field);
  const oldValue = formatAuditValue(field, old_value);
  const newValue = formatAuditValue(field, new_value);

  switch (action) {
    case "create":
      if (field === "tag" && new_value) {
        return `添加了标签「${newValue}」`;
      }
      return `新增${fieldLabel}：${newValue}`;

    case "update":
      return `将${fieldLabel}从「${oldValue}」改为「${newValue}」`;

    case "delete":
      if (field === "tag" && old_value) {
        return `删除了标签「${oldValue}」`;
      }
      return `删除了${fieldLabel}`;

    default:
      return "";
  }
};

export {
  formatAuditField,
  formatAuditValue,
  formatAuditAction,
  formatAuditSummary,
};
