export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1";
  };
  public: {
    Tables: {
      campuses: {
        Row: {
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          university_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          university_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          university_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "campuses_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
        ];
      };
      cat_audit_logs: {
        Row: {
          action: Database["public"]["Enums"]["audit_action"];
          cat_id: string;
          created_at: string | null;
          field: Database["public"]["Enums"]["audit_field"];
          id: string;
          new_value: string | null;
          old_value: string | null;
          user_id: string;
        };
        Insert: {
          action: Database["public"]["Enums"]["audit_action"];
          cat_id: string;
          created_at?: string | null;
          field: Database["public"]["Enums"]["audit_field"];
          id?: string;
          new_value?: string | null;
          old_value?: string | null;
          user_id: string;
        };
        Update: {
          action?: Database["public"]["Enums"]["audit_action"];
          cat_id?: string;
          created_at?: string | null;
          field?: Database["public"]["Enums"]["audit_field"];
          id?: string;
          new_value?: string | null;
          old_value?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cat_audit_logs_cat_id_fkey";
            columns: ["cat_id"];
            isOneToOne: false;
            referencedRelation: "cats";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cat_audit_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      cat_images: {
        Row: {
          cat_id: string;
          created_at: string | null;
          height: number | null;
          id: string;
          sort_order: number | null;
          thumbnail_url: string;
          url: string;
          width: number | null;
        };
        Insert: {
          cat_id: string;
          created_at?: string | null;
          height?: number | null;
          id?: string;
          sort_order?: number | null;
          thumbnail_url: string;
          url: string;
          width?: number | null;
        };
        Update: {
          cat_id?: string;
          created_at?: string | null;
          height?: number | null;
          id?: string;
          sort_order?: number | null;
          thumbnail_url?: string;
          url?: string;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "cat_images_cat_id_fkey";
            columns: ["cat_id"];
            isOneToOne: false;
            referencedRelation: "cats";
            referencedColumns: ["id"];
          },
        ];
      };
      cat_likes: {
        Row: {
          cat_id: string;
          created_at: string | null;
          id: string;
          user_id: string;
        };
        Insert: {
          cat_id: string;
          created_at?: string | null;
          id?: string;
          user_id: string;
        };
        Update: {
          cat_id?: string;
          created_at?: string | null;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cat_likes_cat_id_fkey";
            columns: ["cat_id"];
            isOneToOne: false;
            referencedRelation: "cats";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cat_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      cat_tags: {
        Row: {
          cat_id: string;
          id: string;
          tag_id: string;
        };
        Insert: {
          cat_id: string;
          id?: string;
          tag_id: string;
        };
        Update: {
          cat_id?: string;
          id?: string;
          tag_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cat_tags_cat_id_fkey";
            columns: ["cat_id"];
            isOneToOne: false;
            referencedRelation: "cats";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cat_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      cats: {
        Row: {
          breed: Database["public"]["Enums"]["cat_breed"];
          campus_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          gender: Database["public"]["Enums"]["cat_gender"];
          id: string;
          is_neutered: boolean;
          last_active_at: string | null;
          likes_count: number | null;
          location_name: string | null;
          name: string;
          status: Database["public"]["Enums"]["cat_status"];
          university_id: string | null;
          updated_at: string;
        };
        Insert: {
          breed?: Database["public"]["Enums"]["cat_breed"];
          campus_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          gender?: Database["public"]["Enums"]["cat_gender"];
          id?: string;
          is_neutered?: boolean;
          last_active_at?: string | null;
          likes_count?: number | null;
          location_name?: string | null;
          name: string;
          status?: Database["public"]["Enums"]["cat_status"];
          university_id?: string | null;
          updated_at?: string;
        };
        Update: {
          breed?: Database["public"]["Enums"]["cat_breed"];
          campus_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          gender?: Database["public"]["Enums"]["cat_gender"];
          id?: string;
          is_neutered?: boolean;
          last_active_at?: string | null;
          likes_count?: number | null;
          location_name?: string | null;
          name?: string;
          status?: Database["public"]["Enums"]["cat_status"];
          university_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cats_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cats_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cats_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
        ];
      };
      comment_likes: {
        Row: {
          comment_id: string;
          created_at: string | null;
          id: string;
          user_id: string;
        };
        Insert: {
          comment_id: string;
          created_at?: string | null;
          id?: string;
          user_id: string;
        };
        Update: {
          comment_id?: string;
          created_at?: string | null;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comment_likes_comment_id_fkey";
            columns: ["comment_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comment_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      comments: {
        Row: {
          cat_id: string;
          content: string;
          created_at: string | null;
          id: string;
          likes_count: number | null;
          parent_id: string | null;
          root_comment_id: string | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          cat_id: string;
          content: string;
          created_at?: string | null;
          id?: string;
          likes_count?: number | null;
          parent_id?: string | null;
          root_comment_id?: string | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          cat_id?: string;
          content?: string;
          created_at?: string | null;
          id?: string;
          likes_count?: number | null;
          parent_id?: string | null;
          root_comment_id?: string | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comments_cat_id_fkey";
            columns: ["cat_id"];
            isOneToOne: false;
            referencedRelation: "cats";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_root_comment_id_fkey";
            columns: ["root_comment_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: {
          color: string;
          created_at: string | null;
          id: string;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          color?: string;
          created_at?: string | null;
          id?: string;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          color?: string;
          created_at?: string | null;
          id?: string;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      universities: {
        Row: {
          code: string;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          code: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      users: {
        Row: {
          avatar_url: string | null;
          campus_id: string | null;
          created_at: string | null;
          email: string;
          id: string;
          is_active: boolean | null;
          is_admin: boolean | null;
          name: string;
          university_id: string | null;
          updated_at: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          campus_id?: string | null;
          created_at?: string | null;
          email: string;
          id: string;
          is_active?: boolean | null;
          is_admin?: boolean | null;
          name: string;
          university_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          campus_id?: string | null;
          created_at?: string | null;
          email?: string;
          id?: string;
          is_active?: boolean | null;
          is_admin?: boolean | null;
          name?: string;
          university_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "users_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "users_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_cat_image: {
        Args: {
          p_cat_id: string;
          p_height: number;
          p_thumbnail_url: string;
          p_url: string;
          p_width: number;
        };
        Returns: Json;
      };
      add_cat_tag: {
        Args: { p_cat_id: string; p_tag_name: string };
        Returns: {
          color: string;
          created_at: string;
          id: string;
          name: string;
        }[];
      };
      add_comment: {
        Args: {
          p_cat_id: string;
          p_content: string;
          p_parent_id?: string;
          p_root_id?: string;
        };
        Returns: {
          content: string;
          created_at: string;
          id: string;
          user_info: Json;
        }[];
      };
      create_cat: {
        Args: {
          p_breed: Database["public"]["Enums"]["cat_breed"];
          p_campus_id: string;
          p_description: string;
          p_gender: Database["public"]["Enums"]["cat_gender"];
          p_is_neutered: boolean;
          p_location_name: string;
          p_name: string;
          p_status?: Database["public"]["Enums"]["cat_status"];
          p_university_id?: string;
        };
        Returns: {
          breed: Database["public"]["Enums"]["cat_breed"];
          campus_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          gender: Database["public"]["Enums"]["cat_gender"];
          id: string;
          is_neutered: boolean;
          last_active_at: string | null;
          likes_count: number | null;
          location_name: string | null;
          name: string;
          status: Database["public"]["Enums"]["cat_status"];
          university_id: string | null;
          updated_at: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "cats";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      get_active_campuses: {
        Args: { target_university_id: string };
        Returns: {
          id: string;
          name: string;
          university_id: string;
        }[];
      };
      get_active_universities: {
        Args: never;
        Returns: {
          id: string;
          name: string;
        }[];
      };
      get_cat_audit_logs: {
        Args: { p_cat_id: string; p_limit?: number; p_offset?: number };
        Returns: {
          action: Database["public"]["Enums"]["audit_action"];
          created_at: string;
          field: Database["public"]["Enums"]["audit_field"];
          id: string;
          new_value: string;
          old_value: string;
          user_avatar: string;
          user_id: string;
          user_name: string;
        }[];
      };
      get_cat_by_id: {
        Args: { p_cat_id: string };
        Returns: {
          breed: Database["public"]["Enums"]["cat_breed"];
          campus: Json;
          campus_id: string;
          cover_images: Json;
          created_at: string;
          created_by: string;
          created_by_user: Json;
          description: string;
          gender: Database["public"]["Enums"]["cat_gender"];
          id: string;
          is_liked: boolean;
          is_neutered: boolean;
          last_active_at: string;
          likes_count: number;
          location_name: string;
          name: string;
          status: Database["public"]["Enums"]["cat_status"];
          tags: Json;
          university: Json;
          university_id: string;
          updated_at: string;
        }[];
      };
      get_cats_with_stats: {
        Args: {
          p_campus_id?: string;
          p_limit?: number;
          p_offset?: number;
          p_search?: string;
        };
        Returns: {
          breed: Database["public"]["Enums"]["cat_breed"];
          campus: Json;
          campus_id: string;
          cover_images: Json;
          created_at: string;
          created_by: string;
          created_by_user: Json;
          description: string;
          gender: Database["public"]["Enums"]["cat_gender"];
          id: string;
          is_liked: boolean;
          is_neutered: boolean;
          last_active_at: string;
          likes_count: number;
          location_name: string;
          name: string;
          status: Database["public"]["Enums"]["cat_status"];
          tags: Json;
          university: Json;
          university_id: string;
          updated_at: string;
        }[];
      };
      get_comments_with_stats:
        | {
            Args: { p_cat_id?: string; p_root_comment_id?: string };
            Returns: {
              content: string;
              created_at: string;
              id: string;
              is_liked: boolean;
              likes_count: number;
              parent_id: string;
              reply_count: number;
              reply_to_user: Json;
              root_comment_id: string;
              user_id: string;
              user_info: Json;
            }[];
          }
        | {
            Args: {
              p_cat_id?: string;
              p_limit?: number;
              p_offset?: number;
              p_root_comment_id?: string;
            };
            Returns: {
              content: string;
              created_at: string;
              id: string;
              is_liked: boolean;
              likes_count: number;
              parent_id: string;
              reply_count: number;
              reply_to_user: Json;
              root_comment_id: string;
              user_id: string;
              user_info: Json;
            }[];
          };
      get_current_user_profile: {
        Args: never;
        Returns: {
          avatar_url: string;
          campus_id: string;
          campus_name: string;
          created_at: string;
          email: string;
          id: string;
          name: string;
          university_id: string;
          university_name: string;
        }[];
      };
      remove_cat_tag: {
        Args: { p_cat_id: string; p_tag_id: string };
        Returns: boolean;
      };
      toggle_cat_like: { Args: { p_cat_id: string }; Returns: Json };
      toggle_comment_like: {
        Args: { p_comment_id: string };
        Returns: {
          is_liked: boolean;
          likes_count: number;
        }[];
      };
      update_cat: {
        Args: { p_cat_id: string; p_updates: Json };
        Returns: {
          breed: Database["public"]["Enums"]["cat_breed"];
          campus_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          gender: Database["public"]["Enums"]["cat_gender"];
          id: string;
          is_neutered: boolean;
          last_active_at: string | null;
          likes_count: number | null;
          location_name: string | null;
          name: string;
          status: Database["public"]["Enums"]["cat_status"];
          university_id: string | null;
          updated_at: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "cats";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      update_user: {
        Args: { p_updates: Json };
        Returns: {
          avatar_url: string | null;
          campus_id: string | null;
          created_at: string | null;
          email: string;
          id: string;
          is_active: boolean | null;
          is_admin: boolean | null;
          name: string;
          university_id: string | null;
          updated_at: string | null;
        }[];
        SetofOptions: {
          from: "*";
          to: "users";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
    };
    Enums: {
      audit_action: "create" | "update" | "delete";
      audit_field:
        | "name"
        | "location"
        | "description"
        | "status"
        | "breed"
        | "gender"
        | "neutered"
        | "tag";
      cat_breed:
        | "dragonLi"
        | "gingerTabby"
        | "tuxedoCat"
        | "calicoCat"
        | "tortoiseshellCat"
        | "pureWhite"
        | "pureBlack"
        | "shandongLion"
        | "auspiciousBlack"
        | "jianzhouQuadEar"
        | "yellowTabby"
        | "mixedBreed";
      cat_gender: "male" | "female" | "unknown";
      cat_status: "campus" | "reserved" | "graduated" | "deceased";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      audit_action: ["create", "update", "delete"],
      audit_field: [
        "name",
        "location",
        "description",
        "status",
        "breed",
        "gender",
        "neutered",
        "tag",
      ],
      cat_breed: [
        "dragonLi",
        "gingerTabby",
        "tuxedoCat",
        "calicoCat",
        "tortoiseshellCat",
        "pureWhite",
        "pureBlack",
        "shandongLion",
        "auspiciousBlack",
        "jianzhouQuadEar",
        "yellowTabby",
        "mixedBreed",
      ],
      cat_gender: ["male", "female", "unknown"],
      cat_status: ["campus", "reserved", "graduated", "deceased"],
    },
  },
} as const;
