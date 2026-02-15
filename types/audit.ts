import { Database } from "@/types/database.types";

type AuditLog =
  Database["public"]["Functions"]["get_cat_audit_logs"]["Returns"][0];
type AuditAction = Database["public"]["Enums"]["audit_action"];
type AuditField = Database["public"]["Enums"]["audit_field"];

export { AuditLog, AuditAction, AuditField };
