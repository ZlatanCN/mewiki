import { Tables } from "@/types/database.types";

type User = Tables<"users">;
type University = Tables<"universities">;
type Campus = Tables<"campuses">;

export { University, Campus, User };
