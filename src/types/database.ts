// AUTO-GENERATED from the Supabase database. Don't edit by hand.
// Re-generate after every migration (see supabase/README.md).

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
      availability: {
        Row: {
          id: string
          trip_id: string
          user_id: string
          visibility: string
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          trip_id: string
          user_id?: string
          visibility?: string
          window_end: string
          window_start: string
        }
        Update: {
          id?: string
          trip_id?: string
          user_id?: string
          visibility?: string
          window_end?: string
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_shares: {
        Row: {
          amount: number
          expense_id: string
          settled: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          expense_id: string
          settled?: boolean
          user_id: string
        }
        Update: {
          amount?: number
          expense_id?: string
          settled?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_shares_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_shares_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          id: string
          linked_item_id: string | null
          payer_id: string
          split_type: string
          status: string
          title: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          id?: string
          linked_item_id?: string | null
          payer_id?: string
          split_type?: string
          status?: string
          title: string
          trip_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          id?: string
          linked_item_id?: string | null
          payer_id?: string
          split_type?: string
          status?: string
          title?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_linked_item_id_fkey"
            columns: ["linked_item_id"]
            isOneToOne: false
            referencedRelation: "itinerary_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_payer_id_fkey"
            columns: ["payer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      itinerary_items: {
        Row: {
          backup_for_id: string | null
          created_at: string
          created_by: string | null
          day: string
          id: string
          notes: string | null
          place_id: string | null
          status: string
          trip_id: string
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          backup_for_id?: string | null
          created_at?: string
          created_by?: string | null
          day: string
          id?: string
          notes?: string | null
          place_id?: string | null
          status?: string
          trip_id: string
          window_end: string
          window_start: string
        }
        Update: {
          backup_for_id?: string | null
          created_at?: string
          created_by?: string | null
          day?: string
          id?: string
          notes?: string | null
          place_id?: string | null
          status?: string
          trip_id?: string
          window_end?: string
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_items_backup_for_id_fkey"
            columns: ["backup_for_id"]
            isOneToOne: false
            referencedRelation: "itinerary_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "saved_places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      itinerary_participants: {
        Row: {
          item_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          item_id: string
          user_id: string
        }
        Update: {
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_participants_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "itinerary_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          linked_id: string | null
          linked_type: string | null
          pinned: boolean
          sender_id: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          linked_id?: string | null
          linked_type?: string | null
          pinned?: boolean
          sender_id?: string
          trip_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          linked_id?: string | null
          linked_type?: string | null
          pinned?: boolean
          sender_id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_options: {
        Row: {
          fit_explanation: string | null
          fit_score: number | null
          id: string
          place_id: string | null
          poll_id: string
          proposed_end: string | null
          proposed_start: string | null
        }
        ComputedFields: never
        Insert: {
          fit_explanation?: string | null
          fit_score?: number | null
          id?: string
          place_id?: string | null
          poll_id: string
          proposed_end?: string | null
          proposed_start?: string | null
        }
        Update: {
          fit_explanation?: string | null
          fit_score?: number | null
          id?: string
          place_id?: string | null
          poll_id?: string
          proposed_end?: string | null
          proposed_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "saved_places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          closes_at: string | null
          created_at: string
          created_by: string
          id: string
          method: string
          status: string
          title: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          method?: string
          status?: string
          title: string
          trip_id: string
        }
        Update: {
          closes_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          method?: string
          status?: string
          title?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "polls_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "polls_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      preferences: {
        Row: {
          access_needs: string | null
          budget_max: number | null
          budget_min: number | null
          budget_visibility: string
          hard_nos: Json
          interests: Json
          pace: string | null
          soft_nos: Json
          trip_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_needs?: string | null
          budget_max?: number | null
          budget_min?: number | null
          budget_visibility?: string
          hard_nos?: Json
          interests?: Json
          pace?: string | null
          soft_nos?: Json
          trip_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          access_needs?: string | null
          budget_max?: number | null
          budget_min?: number | null
          budget_visibility?: string
          hard_nos?: Json
          interests?: Json
          pace?: string | null
          soft_nos?: Json
          trip_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "preferences_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          /** Added by migration 20261215000000; may be missing until it is applied. */
          avatar_color?: string | null
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_color?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          avatar_color?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      saved_places: {
        Row: {
          address: string | null
          category: string | null
          confirmed_by_user: boolean
          created_at: string
          est_cost_per_person: number | null
          est_duration_min: number | null
          id: string
          image_url: string | null
          lat: number | null
          lng: number | null
          name: string
          notes: string | null
          source_type: string
          source_url: string | null
          submitted_by: string
          tags: Json
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          category?: string | null
          confirmed_by_user?: boolean
          created_at?: string
          est_cost_per_person?: number | null
          est_duration_min?: number | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name: string
          notes?: string | null
          source_type?: string
          source_url?: string | null
          submitted_by?: string
          tags?: Json
          trip_id: string
        }
        Update: {
          address?: string | null
          category?: string | null
          confirmed_by_user?: boolean
          created_at?: string
          est_cost_per_person?: number | null
          est_duration_min?: number | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name?: string
          notes?: string | null
          source_type?: string
          source_url?: string | null
          submitted_by?: string
          tags?: Json
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_places_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_places_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_members: {
        Row: {
          archived_at: string | null
          group_fit_done: boolean
          invited_by: string | null
          join_status: string
          joined_at: string
          privacy_settings: Json
          role: string
          trip_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          group_fit_done?: boolean
          invited_by?: string | null
          join_status?: string
          joined_at?: string
          privacy_settings?: Json
          role?: string
          trip_id: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          group_fit_done?: boolean
          invited_by?: string | null
          join_status?: string
          joined_at?: string
          privacy_settings?: Json
          role?: string
          trip_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_members_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_updates: {
        Row: {
          created_at: string
          id: string
          kind: string
          related_id: string | null
          summary: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          related_id?: string | null
          summary: string
          trip_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          related_id?: string | null
          summary?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_updates_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          cover: string | null
          cover_photo_path: string | null
          created_at: string
          currency: string
          destination: string | null
          end_date: string | null
          id: string
          join_code: string
          owner_id: string
          start_date: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          cover?: string | null
          cover_photo_path?: string | null
          created_at?: string
          currency?: string
          destination?: string | null
          end_date?: string | null
          id?: string
          join_code?: string
          owner_id?: string
          start_date?: string | null
          title: string
        }
        Update: {
          cover?: string | null
          cover_photo_path?: string | null
          created_at?: string
          currency?: string
          destination?: string | null
          end_date?: string | null
          id?: string
          join_code?: string
          owner_id?: string
          start_date?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "trips_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          choice: string
          conflict_flag: boolean
          option_id: string
          rank: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          choice: string
          conflict_flag?: boolean
          option_id: string
          rank?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          choice?: string
          conflict_flag?: boolean
          option_id?: string
          rank?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_group_fit_summary: { Args: { p_trip_id: string }; Returns: Json }
      join_trip_by_code: { Args: { p_code: string }; Returns: string }
      regenerate_join_code: { Args: { p_trip_id: string }; Returns: string }
      /** Added by migration 20261215010000_invites_and_archive (applied live). */
      invite_trip_mate: { Args: { p_trip_id: string; p_user_id: string }; Returns: undefined }
      my_invitations: {
        Args: Record<PropertyKey, never>
        Returns: {
          trip_id: string
          title: string
          destination: string | null
          start_date: string | null
          end_date: string | null
          invited_by_name: string | null
          member_count: number
          invited_at: string
        }[]
      }
      respond_to_invitation: { Args: { p_trip_id: string; p_accept: boolean }; Returns: undefined }
      save_expense: {
        Args: {
          p_amount: number
          p_category?: string
          p_expense_id?: string
          p_linked_item_id?: string
          p_payer_id?: string
          p_shares: Json
          p_split_type?: string
          p_status?: string
          p_title: string
          p_trip_id: string
        }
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

type PublicSchema = Database["public"]

/** Shortcut: `Tables<'trips'>` is the type of one row in `trips`. */
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
