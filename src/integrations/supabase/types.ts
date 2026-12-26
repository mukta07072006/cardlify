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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_templates: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          image_url: string
          name: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_url: string
          name: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_url?: string
          name?: string
        }
        Relationships: []
      }
      lovely_people: {
        Row: { Name: string; created_at: string; id: number }
        Insert: { Name: string; created_at?: string; id?: number }
        Update: { Name?: string; created_at?: string; id?: number }
        Relationships: []
      }
      fields: {
        Row: {
          background_color: string | null
          background_opacity: number | null
          border_color: string | null
          border_enabled: boolean | null
          border_size: number | null
          created_at: string
          field_name: string
          field_type: string
          font_bold: boolean | null
          font_color: string | null
          font_family: string | null
          font_italic: boolean | null
          font_size: number | null
          height: number
          font_weight: number | null
          letter_spacing: number | null
          line_height: number | null
          opacity: number | null
          rotation: number | null
          shadow_blur: number | null
          shadow_color: string | null
          shadow_enabled: boolean | null
          text_align: string | null
          updated_at: string
          z_index: number | null
          id: string
          project_id: string
          shape: string | null
          width: number
          x_position: number
          y_position: number
        }
        Insert: {
          background_color?: string | null
          background_opacity?: number | null
          border_color?: string | null
          border_enabled?: boolean | null
          border_size?: number | null
          created_at?: string
          field_name: string
          field_type: string
          font_bold?: boolean | null
          font_color?: string | null
          font_family?: string | null
          font_italic?: boolean | null
          font_size?: number | null
          height?: number
          font_weight?: number | null
          letter_spacing?: number | null
          line_height?: number | null
          opacity?: number | null
          rotation?: number | null
          shadow_blur?: number | null
          shadow_color?: string | null
          shadow_enabled?: boolean | null
          text_align?: string | null
          updated_at?: string
          z_index?: number | null
          id?: string
          project_id: string
          shape?: string | null
          width?: number
          x_position?: number
          y_position?: number
        }
        Update: {
          background_color?: string | null
          background_opacity?: number | null
          border_color?: string | null
          border_enabled?: boolean | null
          border_size?: number | null
          created_at?: string
          field_name?: string
          field_type?: string
          font_bold?: boolean | null
          font_color?: string | null
          font_family?: string | null
          font_italic?: boolean | null
          font_size?: number | null
          height?: number
          font_weight?: number | null
          letter_spacing?: number | null
          line_height?: number | null
          opacity?: number | null
          rotation?: number | null
          shadow_blur?: number | null
          shadow_color?: string | null
          shadow_enabled?: boolean | null
          text_align?: string | null
          updated_at?: string
          z_index?: number | null
          id?: string
          project_id?: string
          shape?: string | null
          width?: number
          x_position?: number
          y_position?: number
        }
        Relationships: [
          {
            foreignKeyName: "fields_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      form_fields: {
        Row: {
          created_at: string
          field_type: string
          help_text: string | null
          id: string
          label: string
          options: Json
          placeholder: string | null
          position: number
          project_id: string
          required: boolean
        }
        Insert: {
          created_at?: string
          field_type?: string
          help_text?: string | null
          id?: string
          label: string
          options?: Json
          placeholder?: string | null
          position?: number
          project_id: string
          required?: boolean
        }
        Update: {
          created_at?: string
          field_type?: string
          help_text?: string | null
          id?: string
          label?: string
          options?: Json
          placeholder?: string | null
          position?: number
          project_id?: string
          required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "form_fields_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          elite_expiry_date: string | null
          elite_trial_started_at: string | null
          email: string
          id: string
          name: string
          subscription_tier: Database["public"]["Enums"]["subscription_tier"]
          user_id: string
        }
        Insert: {
          created_at?: string
          elite_expiry_date?: string | null
          elite_trial_started_at?: string | null
          email: string
          id?: string
          name: string
          subscription_tier?: Database["public"]["Enums"]["subscription_tier"]
          user_id: string
        }
        Update: {
          created_at?: string
          elite_expiry_date?: string | null
          elite_trial_started_at?: string | null
          email?: string
          id?: string
          name?: string
          subscription_tier?: Database["public"]["Enums"]["subscription_tier"]
          user_id?: string
        }
        Relationships: []
      }
      project_viewers: {
        Row: {
          created_at: string
          email: string
          id: string
          invited_by: string | null
          invited_by_name: string | null
          project_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          invited_by_name?: string | null
          project_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          invited_by_name?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_viewers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          auto_close_at: string | null
          created_at: string
          email_notifications_enabled: boolean
          email_sender_name: string | null
          form_description: string | null
          form_header_image_url: string | null
          form_title: string | null
          id: string
          max_submissions: number | null
          photo_required: boolean
          project_mode: string
          project_name: string
          slug: string | null
          status: string
          template_image_url: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_close_at?: string | null
          created_at?: string
          email_notifications_enabled?: boolean
          email_sender_name?: string | null
          form_description?: string | null
          form_header_image_url?: string | null
          form_title?: string | null
          id?: string
          max_submissions?: number | null
          project_mode?: string
          project_name: string
          status?: string
          template_image_url?: string | null
          user_id: string
        }
        Update: {
          auto_close_at?: string | null
          created_at?: string
          email_notifications_enabled?: boolean
          email_sender_name?: string | null
          form_description?: string | null
          form_header_image_url?: string | null
          form_title?: string | null
          id?: string
          max_submissions?: number | null
          photo_required?: boolean
          project_mode?: string
          project_name?: string
          status?: string
          template_image_url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          created_at: string
          department: string | null
          email_sent_at: string | null
          field_values: Json | null
          generated_card_url: string | null
          id: string
          participant_id: string | null
          participant_name: string
          photo_url: string | null
          project_id: string
          email_attempts: number
          email_status: string
          idempotency_key: string | null
          respondent_email: string | null
          role: string | null
          serial_code: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          department?: string | null
          email_sent_at?: string | null
          field_values?: Json | null
          generated_card_url?: string | null
          id?: string
          participant_id?: string | null
          participant_name: string
          photo_url?: string | null
          project_id: string
          role?: string | null
          serial_code?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          email_sent_at?: string | null
          field_values?: Json | null
          generated_card_url?: string | null
          id?: string
          participant_id?: string | null
          participant_name?: string
          photo_url?: string | null
          project_id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      submissions_summary: {
        Row: {
          created_at: string | null
          generated_card_url: string | null
          id: string | null
          participant_name: string | null
          project_id: string | null
        }
        Insert: {
          created_at?: string | null
          generated_card_url?: string | null
          id?: string | null
          participant_name?: string | null
          project_id?: string | null
        }
        Update: {
          created_at?: string | null
          generated_card_url?: string | null
          id?: string | null
          participant_name?: string | null
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      claim_elite_trial: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_project_availability: {
        Args: { _project_id: string }
        Returns: Json
      }
      get_subscription_tier: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["subscription_tier"]
      }
      is_project_viewer: {
        Args: { _project_id: string }
        Returns: boolean
      }
      project_submission_count: {
        Args: { _project_id: string }
        Returns: number
      }
      get_my_projects: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string; project_name: string; slug: string; project_mode: string
          status: string; template_image_url: string; created_at: string
          updated_at: string; submission_count: number; emails_sent: number
          max_submissions: number; auto_close_at: string
        }[]
      }
      get_public_project_page: { Args: { _identifier: string }; Returns: Json }
      save_template_fields: { Args: { _project_id: string; _fields: Json }; Returns: number }
      save_form_definition: {
        Args: { _project_id: string; _settings: Json; _questions: Json }
        Returns: number
      }
      submit_response: {
        Args: {
          _identifier: string; _participant_name: string; _answers: Json
          _respondent_email?: string; _photo_url?: string
          _generated_card_url?: string; _idempotency_key?: string
        }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      subscription_tier: "free" | "elite"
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
    Enums: {
      app_role: ["admin", "user"],
      subscription_tier: ["free", "elite"],
    },
  },
} as const
