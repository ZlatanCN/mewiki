import { supabase } from "@/lib/supabase";
import { Cat } from "@/types/cat";

const catsService = {
  async getCats({ pageParam = 0 }: { pageParam?: number } = {}) {
    const { data, error } = await supabase
      .rpc("get_cats_with_stats", {
        p_limit: 20,
        p_offset: pageParam * 20,
      })
      .select("*");

    if (error) throw error;
    return data as Cat[];
  },
  async toggleLike(catId: string) {
    const { data, error } = await supabase.rpc("toggle_cat_like", {
      p_cat_id: catId,
    });

    if (error) throw error;
    return data[0] as { likes_count: number; is_liked: boolean };
  },
};

export { catsService };
