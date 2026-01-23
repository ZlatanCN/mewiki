import { supabase } from "@/lib/supabase";
import { Cat } from "@/types/cat";
import { MOCK_CATS } from "@/data/mock";

const isDevelopment = process.env.NODE_ENV === "development";

const catsService = {
  async getCats({ pageParam = 0 }: { pageParam?: number } = {}) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const pageSize = 20;
      const start = pageParam * pageSize;
      const end = start + pageSize;
      const paginatedCats = MOCK_CATS.slice(start, end);
      return paginatedCats as Cat[];
    }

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
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const cat = MOCK_CATS.find((c) => c.id === catId);
      if (cat) {
        cat.is_liked = !cat.is_liked;
        cat.likes_count += cat.is_liked ? 1 : -1;
        return { is_liked: cat.is_liked, likes_count: cat.likes_count };
      }
      throw new Error("Cat not found");
    }

    const { data, error } = await supabase.rpc("toggle_cat_like", {
      p_cat_id: catId,
    });

    if (error) throw error;
    return data[0] as { likes_count: number; is_liked: boolean };
  },

  async updateCatLocation(catId: string, locationName: string) {
    if (isDevelopment) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const cat = MOCK_CATS.find((c) => c.id === catId);
      if (cat) {
        cat.location_name = locationName;
        return { location_name: locationName };
      }
      throw new Error("Cat not found");
    }

    const { data, error } = await supabase
      .from("cats")
      .update({ location_name: locationName })
      .eq("id", catId)
      .select("location_name")
      .single();

    if (error) throw error;
    return data as { location_name: string };
  },
};

export { catsService };
