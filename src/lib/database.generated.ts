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
      certifications: {
        Row: {
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      course_results: {
        Row: {
          answers: NonNullable<Json>
          course_id: string
          seed: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          course_id: string
          seed: string
          student_id: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          course_id?: string
          seed?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_results_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          draft: NonNullable<Json>
          id: string
          published: Json | null
          published_at: string | null
          published_by: string | null
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          draft: NonNullable<Json>
          id: string
          published?: Json | null
          published_at?: string | null
          published_by?: string | null
          revision?: number
          updated_at?: string
        }
        Update: {
          draft?: NonNullable<Json>
          id?: string
          published?: Json | null
          published_at?: string | null
          published_by?: string | null
          revision?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          created_at: string
          expires_at: string
          granted_by: string | null
          household_id: string
          id: string
          note: string
          order_id: string | null
          package_code: string
          package_name: string
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          granted_by?: string | null
          household_id: string
          id?: string
          note?: string
          order_id?: string | null
          package_code: string
          package_name: string
          revoked_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          granted_by?: string | null
          household_id?: string
          id?: string
          note?: string
          order_id?: string | null
          package_code?: string
          package_name?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_package_code_fkey"
            columns: ["package_code"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["code"]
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
      exam_levels: {
        Row: {
          certification_id: string
          grade_from: number
          grade_to: number
          id: string
        }
        ComputedFields: never
        Insert: {
          certification_id: string
          grade_from: number
          grade_to: number
          id?: string
        }
        Update: {
          certification_id?: string
          grade_from?: number
          grade_to?: number
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_levels_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_sets: {
        Row: {
          access_tier: string
          created_at: string
          duration_minutes: number | null
          editorial_note: string
          exam_year: number | null
          expected_question_count: number | null
          id: string
          is_open: boolean
          level_id: string
          name: string
          round_label: string
        }
        ComputedFields: never
        Insert: {
          access_tier?: string
          created_at?: string
          duration_minutes?: number | null
          editorial_note?: string
          exam_year?: number | null
          expected_question_count?: number | null
          id?: string
          is_open?: boolean
          level_id: string
          name: string
          round_label?: string
        }
        Update: {
          access_tier?: string
          created_at?: string
          duration_minutes?: number | null
          editorial_note?: string
          exam_year?: number | null
          expected_question_count?: number | null
          id?: string
          is_open?: boolean
          level_id?: string
          name?: string
          round_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_sets_level_id_fkey"
            columns: ["level_id"]
            isOneToOne: false
            referencedRelation: "exam_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      glossary_terms: {
        Row: {
          audio_url: string | null
          example_en: string
          example_vi: string
          explain_en: string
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
          example_en?: string
          example_vi?: string
          explain_en?: string
          explain_vi: string
          ipa?: string
          strand: string
          term: string
          updated_at?: string
          vi: string
        }
        Update: {
          audio_url?: string | null
          example_en?: string
          example_vi?: string
          explain_en?: string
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
      package_levels: {
        Row: {
          level_id: string
          package_code: string
        }
        ComputedFields: never
        Insert: {
          level_id: string
          package_code: string
        }
        Update: {
          level_id?: string
          package_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_levels_level_id_fkey"
            columns: ["level_id"]
            isOneToOne: false
            referencedRelation: "exam_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_levels_package_code_fkey"
            columns: ["package_code"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["code"]
          },
        ]
      }
      packages: {
        Row: {
          code: string
          created_at: string
          days: number
          description: string
          is_active: boolean
          list_price: number | null
          name: string
          price: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          days?: number
          description?: string
          is_active?: boolean
          list_price?: number | null
          name: string
          price: number
        }
        Update: {
          code?: string
          created_at?: string
          days?: number
          description?: string
          is_active?: boolean
          list_price?: number | null
          name?: string
          price?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          consent_at: string | null
          consent_version: string | null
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
          consent_at?: string | null
          consent_version?: string | null
          created_at?: string
          full_name?: string
          id: string
          parent_pin_hash?: string | null
          ref_code_used?: string | null
          role?: string
          zalo_phone?: string | null
        }
        Update: {
          consent_at?: string | null
          consent_version?: string | null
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
      question_reviews: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          from_value: string | null
          id: number
          note: string
          question_id: string
          to_value: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          from_value?: string | null
          id?: never
          note?: string
          question_id: string
          to_value?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          from_value?: string | null
          id?: never
          note?: string
          question_id?: string
          to_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_reviews_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_reviews_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          access_tier: string
          ai_verifier_json: Json | null
          approved_by: string | null
          audit_source: string
          correct_key: string
          created_at: string
          curriculum_tags: string[]
          distractors_json: NonNullable<Json>
          exam_set_id: string | null
          exam_slot: number | null
          grade: number
          id: string
          lab_id: string | null
          lane: string
          level: string
          missing_reason: string | null
          options_json: NonNullable<Json>
          qa_note: string
          qa_status: string
          question_origin: string
          replaces_ref: string
          skill_node_id: string
          socratic_json: NonNullable<Json>
          source_file: string
          stem_en: string
          stem_vi: string
          strand: string
          svg_markup: string | null
          usage_type: string
          vocab_keys: string[]
        }
        ComputedFields: never
        Insert: {
          access_tier?: string
          ai_verifier_json?: Json | null
          approved_by?: string | null
          audit_source?: string
          correct_key: string
          created_at?: string
          curriculum_tags?: string[]
          distractors_json: NonNullable<Json>
          exam_set_id?: string | null
          exam_slot?: number | null
          grade: number
          id: string
          lab_id?: string | null
          lane?: string
          level: string
          missing_reason?: string | null
          options_json: NonNullable<Json>
          qa_note?: string
          qa_status?: string
          question_origin?: string
          replaces_ref?: string
          skill_node_id: string
          socratic_json?: NonNullable<Json>
          source_file?: string
          stem_en: string
          stem_vi: string
          strand: string
          svg_markup?: string | null
          usage_type?: string
          vocab_keys?: string[]
        }
        Update: {
          access_tier?: string
          ai_verifier_json?: Json | null
          approved_by?: string | null
          audit_source?: string
          correct_key?: string
          created_at?: string
          curriculum_tags?: string[]
          distractors_json?: NonNullable<Json>
          exam_set_id?: string | null
          exam_slot?: number | null
          grade?: number
          id?: string
          lab_id?: string | null
          lane?: string
          level?: string
          missing_reason?: string | null
          options_json?: NonNullable<Json>
          qa_note?: string
          qa_status?: string
          question_origin?: string
          replaces_ref?: string
          skill_node_id?: string
          socratic_json?: NonNullable<Json>
          source_file?: string
          stem_en?: string
          stem_vi?: string
          strand?: string
          svg_markup?: string | null
          usage_type?: string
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
            foreignKeyName: "questions_exam_set_id_fkey"
            columns: ["exam_set_id"]
            isOneToOne: false
            referencedRelation: "exam_sets"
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
          prerequisite_ids: string[]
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
          prerequisite_ids?: string[]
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
          prerequisite_ids?: string[]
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
          difficulty: number
          fsrs_state: number
          id: string
          lapses: number
          last_review_at: string | null
          learning_steps: number
          next_review_at: string
          question_id: string
          reps: number
          scheduled_days: number
          stability: number
          status: string
          student_id: string
          updated_at: string
          wrong_count: number
        }
        ComputedFields: never
        Insert: {
          consecutive_correct?: number
          difficulty?: number
          fsrs_state?: number
          id?: string
          lapses?: number
          last_review_at?: string | null
          learning_steps?: number
          next_review_at?: string
          question_id: string
          reps?: number
          scheduled_days?: number
          stability?: number
          status?: string
          student_id: string
          updated_at?: string
          wrong_count?: number
        }
        Update: {
          consecutive_correct?: number
          difficulty?: number
          fsrs_state?: number
          id?: string
          lapses?: number
          last_review_at?: string | null
          learning_steps?: number
          next_review_at?: string
          question_id?: string
          reps?: number
          scheduled_days?: number
          stability?: number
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
      get_course: { Args: { p_id: string }; Returns: Json }
      get_exam_set: { Args: { p_set_id: string }; Returns: Json }
      get_my_staff_role: { Args: Record<PropertyKey, never>; Returns: string }
      grant_package: {
        Args: {
          p_household_id: string
          p_note?: string
          p_package_code: string
        }
        Returns: undefined
      }
      list_courses: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          info: Json
        }[]
      }
      list_exam_set_inventory: {
        Args: Record<PropertyKey, never>
        Returns: {
          access_tier: string
          approved_count: number
          certification: string
          certification_id: string
          draft_count: number
          editorial_note: string
          exam_year: number
          expected_question_count: number
          grade_from: number
          grade_to: number
          id: string
          is_open: boolean
          missing_slots_count: number
          name: string
          other_origin_count: number
          past_paper_count: number
          reason_breakdown: Json
          reconstructed_count: number
          round_label: string
          total_questions: number
        }[]
      }
      list_exam_sets: {
        Args: Record<PropertyKey, never>
        Returns: {
          access_tier: string
          certification: string
          certification_id: string
          duration_minutes: number
          grade_from: number
          grade_to: number
          id: string
          name: string
          question_count: number
          unlocked: boolean
        }[]
      }
      list_households: {
        Args: { p_search?: string }
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          student_count: number
          zalo_phone: string
        }[]
      }
      publish_course: {
        Args: { p_id: string; p_revision: number }
        Returns: undefined
      }
      save_course: {
        Args: { p_draft: Json; p_id: string; p_revision: number }
        Returns: number
      }
      save_package: {
        Args: { p_is_new: boolean; p_level_ids: string[]; p_package: Json }
        Returns: undefined
      }
      unpublish_course: { Args: { p_id: string }; Returns: undefined }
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
