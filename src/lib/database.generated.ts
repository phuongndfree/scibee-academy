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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      bug_reports: {
        Row: {
          category: string
          created_at: string
          id: string
          note: string
          question_id: string
          stars_awarded: number
          status: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          note: string
          question_id: string
          stars_awarded?: number
          status?: string
          student_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          note?: string
          question_id?: string
          stars_awarded?: number
          status?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bug_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bug_reports_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_attempts: {
        Row: {
          answers_json: NonNullable<Json>
          created_at: string
          duration_sec: number
          exam_mode: string
          household_id: string | null
          id: string
          max_score: number
          score: number
          scoring_mode: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers_json: NonNullable<Json>
          created_at?: string
          duration_sec: number
          exam_mode: string
          household_id?: string | null
          id?: string
          max_score: number
          score: number
          scoring_mode: string
          student_id?: string | null
        }
        Update: {
          answers_json?: NonNullable<Json>
          created_at?: string
          duration_sec?: number
          exam_mode?: string
          household_id?: string | null
          id?: string
          max_score?: number
          score?: number
          scoring_mode?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_attempts_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_attempts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      glossary_terms: {
        Row: {
          audio_url: string | null
          example_vi: string
          explain_vi: string
          ipa: string
          strand: string
          term: string
          updated_at: string
          vi: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          example_vi?: string
          explain_vi: string
          ipa?: string
          strand: string
          term: string
          updated_at?: string
          vi: string
        }
        Update: {
          audio_url?: string | null
          example_vi?: string
          explain_vi?: string
          ipa?: string
          strand?: string
          term?: string
          updated_at?: string
          vi?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          child_grade: string
          created_at: string
          id: string
          parent_name: string
          ref_code: string | null
          source: string
          zalo_phone: string
        }
        ComputedFields: never
        Insert: {
          child_grade: string
          created_at?: string
          id?: string
          parent_name: string
          ref_code?: string | null
          source?: string
          zalo_phone: string
        }
        Update: {
          child_grade?: string
          created_at?: string
          id?: string
          parent_name?: string
          ref_code?: string | null
          source?: string
          zalo_phone?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          activated_at: string | null
          amount: number
          child_grade: string
          created_at: string
          expires_at: string | null
          household_id: string | null
          id: string
          order_code: string
          package_code: string
          parent_name: string
          ref_code: string | null
          status: string
          webhook_tx_id: string | null
          zalo_phone: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          amount: number
          child_grade: string
          created_at?: string
          expires_at?: string | null
          household_id?: string | null
          id?: string
          order_code: string
          package_code?: string
          parent_name: string
          ref_code?: string | null
          status?: string
          webhook_tx_id?: string | null
          zalo_phone: string
        }
        Update: {
          activated_at?: string | null
          amount?: number
          child_grade?: string
          created_at?: string
          expires_at?: string | null
          household_id?: string | null
          id?: string
          order_code?: string
          package_code?: string
          parent_name?: string
          ref_code?: string | null
          status?: string
          webhook_tx_id?: string | null
          zalo_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          parent_pin_hash: string | null
          ref_code_used: string | null
          role: string
          zalo_phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          parent_pin_hash?: string | null
          ref_code_used?: string | null
          role?: string
          zalo_phone?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          parent_pin_hash?: string | null
          ref_code_used?: string | null
          role?: string
          zalo_phone?: string | null
        }
        Relationships: []
      }
      questions: {
        Row: {
          approved_by: string | null
          audit_source: string
          correct_key: string
          created_at: string
          curriculum_tags: string[]
          distractors_json: NonNullable<Json>
          grade: number
          id: string
          lab_id: string | null
          lane: string
          level: string
          options_json: NonNullable<Json>
          qa_status: string
          skill_node_id: string
          socratic_json: NonNullable<Json>
          stem_en: string
          stem_vi: string
          strand: string
          svg_markup: string | null
          vocab_keys: string[]
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          audit_source?: string
          correct_key: string
          created_at?: string
          curriculum_tags?: string[]
          distractors_json: NonNullable<Json>
          grade: number
          id: string
          lab_id?: string | null
          lane?: string
          level: string
          options_json: NonNullable<Json>
          qa_status?: string
          skill_node_id: string
          socratic_json?: NonNullable<Json>
          stem_en: string
          stem_vi: string
          strand: string
          svg_markup?: string | null
          vocab_keys?: string[]
        }
        Update: {
          approved_by?: string | null
          audit_source?: string
          correct_key?: string
          created_at?: string
          curriculum_tags?: string[]
          distractors_json?: NonNullable<Json>
          grade?: number
          id?: string
          lab_id?: string | null
          lane?: string
          level?: string
          options_json?: NonNullable<Json>
          qa_status?: string
          skill_node_id?: string
          socratic_json?: NonNullable<Json>
          stem_en?: string
          stem_vi?: string
          strand?: string
          svg_markup?: string | null
          vocab_keys?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "questions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_skill_node_id_fkey"
            columns: ["skill_node_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          bank_json: NonNullable<Json>
          brand_name: string
          contact_email: string
          expert_json: NonNullable<Json>
          id: string
          pricing_json: NonNullable<Json>
          tagline: string
          updated_at: string
          updated_by: string | null
          zalo_group_url: string
          zalo_phone: string
        }
        ComputedFields: never
        Insert: {
          bank_json: NonNullable<Json>
          brand_name: string
          contact_email?: string
          expert_json: NonNullable<Json>
          id?: string
          pricing_json: NonNullable<Json>
          tagline: string
          updated_at?: string
          updated_by?: string | null
          zalo_group_url?: string
          zalo_phone?: string
        }
        Update: {
          bank_json?: NonNullable<Json>
          brand_name?: string
          contact_email?: string
          expert_json?: NonNullable<Json>
          id?: string
          pricing_json?: NonNullable<Json>
          tagline?: string
          updated_at?: string
          updated_by?: string | null
          zalo_group_url?: string
          zalo_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_nodes: {
        Row: {
          created_at: string
          curriculum_tags: string[]
          grade: number
          id: string
          method_card_md: string | null
          strand: string
          title_en: string
          title_vi: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          curriculum_tags?: string[]
          grade: number
          id: string
          method_card_md?: string | null
          strand: string
          title_en: string
          title_vi: string
        }
        Update: {
          created_at?: string
          curriculum_tags?: string[]
          grade?: number
          id?: string
          method_card_md?: string | null
          strand?: string
          title_en?: string
          title_vi?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          created_at: string
          display_name: string
          grade: number
          household_id: string
          id: string
          streak_days: number
          streak_freezes: number
          total_stars: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          grade: number
          household_id: string
          id?: string
          streak_days?: number
          streak_freezes?: number
          total_stars?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          grade?: number
          household_id?: string
          id?: string
          streak_days?: number
          streak_freezes?: number
          total_stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "students_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wrong_items: {
        Row: {
          consecutive_correct: number
          id: string
          next_review_at: string
          question_id: string
          status: string
          student_id: string
          updated_at: string
          wrong_count: number
        }
        ComputedFields: never
        Insert: {
          consecutive_correct?: number
          id?: string
          next_review_at?: string
          question_id: string
          status?: string
          student_id: string
          updated_at?: string
          wrong_count?: number
        }
        Update: {
          consecutive_correct?: number
          id?: string
          next_review_at?: string
          question_id?: string
          status?: string
          student_id?: string
          updated_at?: string
          wrong_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "wrong_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wrong_items_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bootstrap_my_staff_profile: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_staff_role: { Args: Record<PropertyKey, never>; Returns: string }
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
    Enums: {},
  },
} as const
