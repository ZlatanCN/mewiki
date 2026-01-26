import { Database, Enums, Tables } from "@/types/database.types";

type Cat = Tables<"cats">;
type CatImage = Tables<"cat_images">;
type CatTag = Tables<"cat_tags">;
type CatLike = Tables<"cat_likes">;
type CatStatus = Enums<"cat_status">;
type CatGender = Enums<"cat_gender">;
type CatWithStats =
  Database["public"]["Functions"]["get_cats_with_stats"]["Returns"][0];

export { Cat, CatImage, CatStatus, CatTag, CatLike, CatGender, CatWithStats };
