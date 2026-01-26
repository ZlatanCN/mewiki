import AsyncStorage from "expo-sqlite/kv-store";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";
import { Database } from "@/types/database.types";

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabasePublishableKey =
  Constants.expoConfig?.extra?.supabasePublishableKey;

if (!supabaseUrl || !supabasePublishableKey) {
  console.error("Supabase 配置缺失，请检查环境变量或 app.config.ts");
}

const supabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export { supabase };
