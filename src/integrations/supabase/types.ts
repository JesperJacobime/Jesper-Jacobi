export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      auto_chat_rules: {
        Row: {
          id: string
          keywords: string[]
          reply_text: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          keywords?: string[]
          reply_text: string
        }
        Update: {
          id?: string
          keywords?: string[]
          reply_text?: string
        }
        Relationships: []
      }
      auto_feed_templates: {
        Row: {
          content: string
          id: string
          last_used_at: string | null
          times_used: number
          title: string
        }
        ComputedFields: never
        Insert: {
          content: string
          id?: string
          last_used_at?: string | null
          times_used?: number
          title: string
        }
        Update: {
          content?: string
          id?: string
          last_used_at?: string | null
          times_used?: number
          title?: string
        }
        Relationships: []
      }
      avatar_projects: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          id: string
          model_path: string | null
          name: string
          photo_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          model_path?: string | null
          name?: string
          photo_path?: string | null
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          model_path?: string | null
          name?: string
          photo_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      brain_entries: {
        Row: {
          active: boolean
          content: string
          created_at: string
          id: string
          sort_order: number
          title: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content: string
          created_at?: string
          id?: string
          sort_order?: number
          title: string
          topic: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          content?: string
          created_at?: string
          id?: string
          sort_order?: number
          title?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      brain_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      brain_pulse_queue: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          published_at: string | null
          target_path: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          published_at?: string | null
          target_path: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          published_at?: string | null
          target_path?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          sender_role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_role?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          topic?: string
        }
        Relationships: []
      }
      content_deliveries: {
        Row: {
          attempts: number
          created_at: string
          external_url: string | null
          id: string
          last_error: string | null
          next_retry_at: string | null
          platform: string
          queue_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          external_url?: string | null
          id?: string
          last_error?: string | null
          next_retry_at?: string | null
          platform: string
          queue_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          external_url?: string | null
          id?: string
          last_error?: string | null
          next_retry_at?: string | null
          platform?: string
          queue_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_deliveries_platform_fkey"
            columns: ["platform"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["platform"]
          },
          {
            foreignKeyName: "content_deliveries_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "content_queue"
            referencedColumns: ["id"]
          },
        ]
      }
      content_queue: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string
          created_at: string
          id: string
          image_path: string | null
          link_url: string | null
          scheduled_for: string | null
          source_id: string | null
          source_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body: string
          created_at?: string
          id?: string
          image_path?: string | null
          link_url?: string | null
          scheduled_for?: string | null
          source_id?: string | null
          source_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          created_at?: string
          id?: string
          image_path?: string | null
          link_url?: string | null
          scheduled_for?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      delivery_logs: {
        Row: {
          attempt: number
          created_at: string
          delivery_id: string
          id: string
          note: string | null
          ok: boolean
        }
        ComputedFields: never
        Insert: {
          attempt: number
          created_at?: string
          delivery_id: string
          id?: string
          note?: string | null
          ok: boolean
        }
        Update: {
          attempt?: number
          created_at?: string
          delivery_id?: string
          id?: string
          note?: string | null
          ok?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "delivery_logs_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "content_deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      drama_angles: {
        Row: {
          category: string
          created_at: string
          id: string
          keywords: string[]
          last_used_at: string | null
          line: string
          target_path: string
          times_used: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          keywords?: string[]
          last_used_at?: string | null
          line: string
          target_path?: string
          times_used?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          keywords?: string[]
          last_used_at?: string | null
          line?: string
          target_path?: string
          times_used?: number
        }
        Relationships: []
      }
      drama_hooks: {
        Row: {
          created_at: string
          id: string
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          text?: string
        }
        Relationships: []
      }
      feed_metric_events: {
        Row: {
          created_at: string
          metric: string
          post_id: string
          voter_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          metric: string
          post_id: string
          voter_hash: string
        }
        Update: {
          created_at?: string
          metric?: string
          post_id?: string
          voter_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_metric_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "live_feed_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_posts: {
        Row: {
          category: string | null
          content: string
          created_at: string
          id: string
          is_auto: boolean
          source_name: string | null
          source_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          id?: string
          is_auto?: boolean
          source_name?: string | null
          source_url?: string | null
          title: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          id?: string
          is_auto?: boolean
          source_name?: string | null
          source_url?: string | null
          title?: string
        }
        Relationships: []
      }
      live_feed_posts: {
        Row: {
          agree_count: number
          category: string
          content: string
          created_at: string
          disagree_count: number
          dwell_count: number
          id: string
          is_hot_take: boolean
          momentum_score: number
          seo_keywords: string[]
          shares_count: number
          slug: string
          target_path: string
          views_count: number
          x_post_id: string | null
          x_posted_at: string | null
        }
        ComputedFields: never
        Insert: {
          agree_count?: number
          category?: string
          content: string
          created_at?: string
          disagree_count?: number
          dwell_count?: number
          id?: string
          is_hot_take?: boolean
          momentum_score?: number
          seo_keywords?: string[]
          shares_count?: number
          slug: string
          target_path?: string
          views_count?: number
          x_post_id?: string | null
          x_posted_at?: string | null
        }
        Update: {
          agree_count?: number
          category?: string
          content?: string
          created_at?: string
          disagree_count?: number
          dwell_count?: number
          id?: string
          is_hot_take?: boolean
          momentum_score?: number
          seo_keywords?: string[]
          shares_count?: number
          slug?: string
          target_path?: string
          views_count?: number
          x_post_id?: string | null
          x_posted_at?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          category: string
          content: string
          cover_url: string | null
          created_at: string
          excerpt: string
          id: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      showroom_settings: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          edition: string
          id: number
          model_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          edition?: string
          id?: number
          model_path?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          edition?: string
          id?: number
          model_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_accounts: {
        Row: {
          auto_publish: boolean
          enabled: boolean
          handle: string | null
          last_check_at: string | null
          last_check_note: string | null
          last_check_ok: boolean | null
          platform: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_publish?: boolean
          enabled?: boolean
          handle?: string | null
          last_check_at?: string | null
          last_check_note?: string | null
          last_check_ok?: boolean | null
          platform: string
          updated_at?: string
        }
        Update: {
          auto_publish?: boolean
          enabled?: boolean
          handle?: string | null
          last_check_at?: string | null
          last_check_note?: string | null
          last_check_ok?: boolean | null
          platform?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vitrine_settings: {
        Row: {
          depth: number
          id: number
          life: number
          light: string
          portrait_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          depth?: number
          id?: number
          life?: number
          light?: string
          portrait_url?: string | null
          updated_at?: string
        }
        Update: {
          depth?: number
          id?: number
          life?: number
          light?: string
          portrait_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      wardrobe_items: {
        Row: {
          active: boolean
          category: string
          color: string
          created_at: string
          finish: string
          id: string
          name: string
          sort_order: number
          style: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          color?: string
          created_at?: string
          finish?: string
          id?: string
          name: string
          sort_order?: number
          style?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          color?: string
          created_at?: string
          finish?: string
          id?: string
          name?: string
          sort_order?: number
          style?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_content: {
        Args: { _id: string; _scheduled_for?: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          body: string
          created_at: string
          id: string
          image_path: string | null
          link_url: string | null
          scheduled_for: string | null
          source_id: string | null
          source_type: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "content_queue"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_pulse_quote: { Args: { seed: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_feed_metric: {
        Args: { metric_name: string; post_id: string }
        Returns: {
          agree_count: number
          category: string
          content: string
          created_at: string
          disagree_count: number
          dwell_count: number
          id: string
          is_hot_take: boolean
          momentum_score: number
          seo_keywords: string[]
          shares_count: number
          slug: string
          target_path: string
          views_count: number
          x_post_id: string | null
          x_posted_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "live_feed_posts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      publish_drama_post: {
        Args: { force?: boolean }
        Returns: {
          agree_count: number
          category: string
          content: string
          created_at: string
          disagree_count: number
          dwell_count: number
          id: string
          is_hot_take: boolean
          momentum_score: number
          seo_keywords: string[]
          shares_count: number
          slug: string
          target_path: string
          views_count: number
          x_post_id: string | null
          x_posted_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "live_feed_posts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      publish_next_auto_post: {
        Args: { force?: boolean }
        Returns: {
          category: string | null
          content: string
          created_at: string
          id: string
          is_auto: boolean
          source_name: string | null
          source_url: string | null
          title: string
        }
        SetofOptions: {
          from: "*"
          to: "feed_posts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_feed_metric: {
        Args: { _metric: string; _post_id: string; _voter_hash: string }
        Returns: boolean
      }
      send_chat_message: {
        Args: { _content: string; _conversation_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
