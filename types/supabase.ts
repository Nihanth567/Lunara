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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      couple_members: {
        Row: {
          couple_id: string
          joined_at: string
          name: string
          user_id: string
        }
        Insert: {
          couple_id: string
          joined_at?: string
          name: string
          user_id: string
        }
        Update: {
          couple_id?: string
          joined_at?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "couple_members_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      couples: {
        Row: {
          created_at: string
          current_streak: number
          id: string
          invite_code: string
          longest_streak: number
          member_count: number
          start_date: string
          together_points: number
          next_together: string | null
        }
        Insert: {
          created_at?: string
          current_streak?: number
          id?: string
          invite_code: string
          longest_streak?: number
          member_count?: number
          start_date?: string
          together_points?: number
        }
        Update: {
          created_at?: string
          current_streak?: number
          id?: string
          invite_code?: string
          longest_streak?: number
          member_count?: number
          start_date?: string
          together_points?: number
        }
        Relationships: []
      }
      entries: {
        Row: {
          couple_id: string
          cute: string
          date: string
          grateful: string
          grow: string
          grow_followup: string | null
          grow_followup_at: string | null
          reaction: string | null
          submitted: boolean
          updated_at: string
          user_id: string
          voice_cute: string | null
          voice_cute_duration_ms: number | null
          voice_grateful: string | null
          voice_grateful_duration_ms: number | null
          voice_grow: string | null
          voice_grow_duration_ms: number | null
          prompt_key: string | null
          answer: string
          answer_photo_path: string | null
          answer_voice_path: string | null
          answer_voice_duration_ms: number | null
        }
        Insert: {
          couple_id: string
          cute?: string
          date: string
          grateful?: string
          grow?: string
          grow_followup?: string | null
          grow_followup_at?: string | null
          reaction?: string | null
          submitted?: boolean
          updated_at?: string
          user_id: string
          voice_cute?: string | null
          voice_cute_duration_ms?: number | null
          voice_grateful?: string | null
          voice_grateful_duration_ms?: number | null
          voice_grow?: string | null
          voice_grow_duration_ms?: number | null
          prompt_key?: string | null
          answer?: string
          answer_photo_path?: string | null
          answer_voice_path?: string | null
          answer_voice_duration_ms?: number | null
        }
        Update: {
          couple_id?: string
          cute?: string
          date?: string
          grateful?: string
          grow?: string
          grow_followup?: string | null
          grow_followup_at?: string | null
          reaction?: string | null
          submitted?: boolean
          updated_at?: string
          user_id?: string
          voice_cute?: string | null
          voice_cute_duration_ms?: number | null
          voice_grateful?: string | null
          voice_grateful_duration_ms?: number | null
          voice_grow?: string | null
          voice_grow_duration_ms?: number | null
          prompt_key?: string | null
          answer?: string
          answer_photo_path?: string | null
          answer_voice_path?: string | null
          answer_voice_duration_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "entries_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      keepsakes: {
        Row: {
          answer: string
          couple_id: string
          question_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answer?: string
          couple_id: string
          question_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer?: string
          couple_id?: string
          question_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keepsakes_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      list_items: {
        Row: {
          couple_id: string
          created_at: string
          created_by: string
          id: string
          needs_both: boolean
          note: string
          position: number
          title: string
          updated_at: string
        }
        Insert: {
          couple_id: string
          created_at?: string
          created_by: string
          id?: string
          needs_both?: boolean
          note?: string
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          couple_id?: string
          created_at?: string
          created_by?: string
          id?: string
          needs_both?: boolean
          note?: string
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "list_items_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      list_item_checks: {
        Row: {
          checked_at: string
          item_id: string
          user_id: string
        }
        Insert: {
          checked_at?: string
          item_id: string
          user_id: string
        }
        Update: {
          checked_at?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "list_item_checks_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "list_items"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          birthday: string | null
          created_at: string
          expo_push_token: string | null
          id: string
          is_subscribed: boolean
          name: string
          pronouns: string | null
          color: string | null
          otter_fur: number
          otter_thing: number
          more_of: string[]
          living: string | null
          revenuecat_app_user_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          birthday?: string | null
          created_at?: string
          expo_push_token?: string | null
          id: string
          is_subscribed?: boolean
          name?: string
          pronouns?: string | null
          revenuecat_app_user_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          birthday?: string | null
          created_at?: string
          expo_push_token?: string | null
          id?: string
          is_subscribed?: boolean
          name?: string
          pronouns?: string | null
          revenuecat_app_user_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      drops: {
        Row: {
          caption: string
          couple_id: string
          created_at: string
          from_user: string
          id: string
          kind: string
          storage_path: string | null
        }
        Insert: {
          caption?: string
          couple_id: string
          created_at?: string
          from_user: string
          id?: string
          kind: string
          storage_path?: string | null
        }
        Update: {
          caption?: string
          couple_id?: string
          created_at?: string
          from_user?: string
          id?: string
          kind?: string
          storage_path?: string | null
        }
        Relationships: []
      }
      streak_freezes: {
        Row: {
          couple_id: string
          created_at: string
          created_by: string
          date: string
        }
        Insert: {
          couple_id: string
          created_at?: string
          created_by: string
          date: string
        }
        Update: {
          couple_id?: string
          created_at?: string
          created_by?: string
          date?: string
        }
        Relationships: []
      }
      know_me_answers: {
        Row: {
          choice_id: string
          couple_id: string
          question_id: string
          role: string
          round_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          choice_id: string
          couple_id: string
          question_id: string
          role: string
          round_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          choice_id?: string
          couple_id?: string
          question_id?: string
          role?: string
          round_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      couple_markers: {
        Row: {
          couple_id: string
          together_since: string | null
          updated_at: string
        }
        Insert: {
          couple_id: string
          together_since?: string | null
          updated_at?: string
        }
        Update: {
          couple_id?: string
          together_since?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      loft_state: {
        Row: {
          couple_id: string
          decor: Json
          embers: number
          fox_name: string
          glow_bonus: number
          updated_at: string
        }
        Insert: {
          couple_id: string
          decor?: Json
          embers?: number
          fox_name?: string
          glow_bonus?: number
          updated_at?: string
        }
        Update: {
          couple_id?: string
          decor?: Json
          embers?: number
          fox_name?: string
          glow_bonus?: number
          updated_at?: string
        }
        Relationships: []
      }
      promises: {
        Row: {
          completed_at: string | null
          couple_id: string
          created_at: string
          created_by: string
          id: string
          schedule: string
          title: string
          mode: string
          timeframe: string
        }
        Insert: {
          completed_at?: string | null
          couple_id: string
          created_at?: string
          created_by: string
          id?: string
          schedule?: string
          title: string
        }
        Update: {
          completed_at?: string | null
          couple_id?: string
          created_at?: string
          created_by?: string
          id?: string
          schedule?: string
          title?: string
        }
        Relationships: []
      }
      promise_proofs: {
        Row: {
          created_at: string
          drop_id: string | null
          promise_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          drop_id?: string | null
          promise_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          drop_id?: string | null
          promise_id?: string
          user_id?: string
        }
        Relationships: []
      }
      postcards: {
        Row: {
          couple_id: string
          created_at: string
          date: string
          keepsake: string
          line: string
          saved_by: string
        }
        Insert: {
          couple_id: string
          created_at?: string
          date: string
          keepsake?: string
          line: string
          saved_by: string
        }
        Update: {
          couple_id?: string
          created_at?: string
          date?: string
          keepsake?: string
          line?: string
          saved_by?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_couple: {
        Args: { p_user_name: string }
        Returns: {
          created_at: string
          current_streak: number
          id: string
          invite_code: string
          longest_streak: number
          member_count: number
          start_date: string
          together_points: number
        }
        SetofOptions: {
          from: "*"
          to: "couples"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_my_couple: {
        Args: never
        Returns: {
          current_streak: number
          id: string
          invite_code: string
          is_subscribed: boolean
          longest_streak: number
          partner_name: string
          start_date: string
          together_points: number
        }[]
      }
      partner_submitted_tonight: {
        Args: { p_couple_id: string; p_date: string }
        Returns: boolean
      }
      join_couple: {
        Args: { p_invite_code: string; p_user_name: string }
        Returns: {
          created_at: string
          current_streak: number
          id: string
          invite_code: string
          longest_streak: number
          member_count: number
          start_date: string
          together_points: number
        }
        SetofOptions: {
          from: "*"
          to: "couples"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      purchase_decor: {
        Args: { p_item_id: string; p_slot: string }
        Returns: number
      }
      unpair_couple: {
        Args: Record<string, never>
        Returns: undefined
      }
      create_promise: {
        Args: { p_title: string; p_schedule?: string }
        Returns: string
      }
      prove_promise: {
        Args: { p_promise: string; p_drop: string }
        Returns: Json
      }
      create_shared_promise: {
        Args: { p_title: string; p_mode: string; p_timeframe: string }
        Returns: string
      }
      tick_promise: {
        Args: { p_promise: string }
        Returns: Json
      }
      swap_prompt: {
        Args: { p_date: string; p_key: string }
        Returns: string
      }
      market_state: {
        Args: Record<string, never>
        Returns: Json
      }
      purchase_market_item: {
        Args: { p_item_id: string }
        Returns: Json
      }
      send_doodle: {
        Args: { p_path: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
