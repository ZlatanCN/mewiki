import { Database, Tables } from "@/types/database.types";

type User = Tables<"users">;
type University =
  Database["public"]["Functions"]["get_active_universities"]["Returns"][0];
type Campus =
  Database["public"]["Functions"]["get_active_campuses"]["Returns"][0];
type UserWithStats =
  Database["public"]["Functions"]["get_current_user_profile"]["Returns"][0];

export { University, Campus, User, UserWithStats };
