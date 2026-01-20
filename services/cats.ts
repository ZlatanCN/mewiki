import { supabase } from "@/lib/supabase";
import { Cat } from "@/types/cat";
import { MOCK_CATS } from "@/data/mock";

const isDevelopment = process.env.NODE_ENV === "development";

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
  async getCatById(id: string) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_CATS.find((c) => c.id === id) as Cat;
    }

    const { data, error } = await supabase
      .from("cats")
      .select("*, created_by(*), cover_images(*), tags(*)")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as Cat;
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
