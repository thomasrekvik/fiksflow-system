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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          record_id: string | null
          table_name: string | null
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          record_id?: string | null
          table_name?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          record_id?: string | null
          table_name?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      booking_images: {
        Row: {
          booking_id: string
          created_at: string
          file_name: string
          file_path: string
          id: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          file_name: string
          file_path: string
          id?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_images_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          brand_model: string
          cancellation_reason: string | null
          converted_repair_id: string | null
          created_at: string
          customer_name: string
          device_type: string
          id: string
          location: string
          phone_number: string
          preferred_date: string | null
          preferred_time: string | null
          preferred_time_slot: string | null
          problem_description: string
          status: string
          updated_at: string
        }
        Insert: {
          brand_model: string
          cancellation_reason?: string | null
          converted_repair_id?: string | null
          created_at?: string
          customer_name: string
          device_type: string
          id?: string
          location: string
          phone_number: string
          preferred_date?: string | null
          preferred_time?: string | null
          preferred_time_slot?: string | null
          problem_description: string
          status?: string
          updated_at?: string
        }
        Update: {
          brand_model?: string
          cancellation_reason?: string | null
          converted_repair_id?: string | null
          created_at?: string
          customer_name?: string
          device_type?: string
          id?: string
          location?: string
          phone_number?: string
          preferred_date?: string | null
          preferred_time?: string | null
          preferred_time_slot?: string | null
          problem_description?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_converted_repair_id_fkey"
            columns: ["converted_repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_location: string | null
          sender_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_location?: string | null
          sender_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_location?: string | null
          sender_name?: string
          user_id?: string
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          accent_color: string | null
          address: string | null
          bank_account: string | null
          city: string | null
          country: string | null
          country_code: string | null
          created_at: string
          currency: string | null
          date_format: string | null
          default_vat_rate: number | null
          default_warranty_days: number | null
          email: string | null
          id: string
          invoice_footer: string | null
          language: string | null
          logo_url: string | null
          name: string
          notify_by_email: boolean
          notify_by_sms: boolean
          org_number: string | null
          phone: string | null
          postal_code: string | null
          primary_color: string | null
          privacy_policy_url: string | null
          repair_number_prefix: string | null
          repair_terms: string | null
          setup_completed: boolean
          sms_sender_name: string | null
          tagline: string | null
          timezone: string | null
          updated_at: string
          vat_number: string | null
          website: string | null
        }
        Insert: {
          accent_color?: string | null
          address?: string | null
          bank_account?: string | null
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          currency?: string | null
          date_format?: string | null
          default_vat_rate?: number | null
          default_warranty_days?: number | null
          email?: string | null
          id?: string
          invoice_footer?: string | null
          language?: string | null
          logo_url?: string | null
          name: string
          notify_by_email?: boolean
          notify_by_sms?: boolean
          org_number?: string | null
          phone?: string | null
          postal_code?: string | null
          primary_color?: string | null
          privacy_policy_url?: string | null
          repair_number_prefix?: string | null
          repair_terms?: string | null
          setup_completed?: boolean
          sms_sender_name?: string | null
          tagline?: string | null
          timezone?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          accent_color?: string | null
          address?: string | null
          bank_account?: string | null
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          currency?: string | null
          date_format?: string | null
          default_vat_rate?: number | null
          default_warranty_days?: number | null
          email?: string | null
          id?: string
          invoice_footer?: string | null
          language?: string | null
          logo_url?: string | null
          name?: string
          notify_by_email?: boolean
          notify_by_sms?: boolean
          org_number?: string | null
          phone?: string | null
          postal_code?: string | null
          primary_color?: string | null
          privacy_policy_url?: string | null
          repair_number_prefix?: string | null
          repair_terms?: string | null
          setup_completed?: boolean
          sms_sender_name?: string | null
          tagline?: string | null
          timezone?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Relationships: []
      }
      inventory: {
        Row: {
          available_all_locations: boolean
          barcode: string | null
          category: string | null
          category_id: string | null
          created_at: string
          id: string
          location: string | null
          min_quantity: number
          name: string
          price: number
          quantity_in_stock: number
          sku: string | null
          supplier_id: string | null
          updated_at: string
          warehouse_type: string
        }
        Insert: {
          available_all_locations?: boolean
          barcode?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          id?: string
          location?: string | null
          min_quantity?: number
          name: string
          price?: number
          quantity_in_stock?: number
          sku?: string | null
          supplier_id?: string | null
          updated_at?: string
          warehouse_type?: string
        }
        Update: {
          available_all_locations?: boolean
          barcode?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          id?: string
          location?: string | null
          min_quantity?: number
          name?: string
          price?: number
          quantity_in_stock?: number
          sku?: string | null
          supplier_id?: string | null
          updated_at?: string
          warehouse_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_count_items: {
        Row: {
          count_id: string
          counted_quantity: number | null
          created_at: string
          discrepancy: number | null
          id: string
          inventory_id: string
          product_name: string
          system_quantity: number
        }
        Insert: {
          count_id: string
          counted_quantity?: number | null
          created_at?: string
          discrepancy?: number | null
          id?: string
          inventory_id: string
          product_name: string
          system_quantity?: number
        }
        Update: {
          count_id?: string
          counted_quantity?: number | null
          created_at?: string
          discrepancy?: number | null
          id?: string
          inventory_id?: string
          product_name?: string
          system_quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_count_items_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "inventory_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_counts: {
        Row: {
          category_filter: string | null
          completed_at: string | null
          counted_by: string | null
          counted_by_email: string | null
          created_at: string
          id: string
          location: string
          notes: string | null
          status: string
        }
        Insert: {
          category_filter?: string | null
          completed_at?: string | null
          counted_by?: string | null
          counted_by_email?: string | null
          created_at?: string
          id?: string
          location: string
          notes?: string | null
          status?: string
        }
        Update: {
          category_filter?: string | null
          completed_at?: string | null
          counted_by?: string | null
          counted_by_email?: string | null
          created_at?: string
          id?: string
          location?: string
          notes?: string | null
          status?: string
        }
        Relationships: []
      }
      inventory_prices: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          location: string
          purchase_price: number
          sell_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
          purchase_price?: number
          sell_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
          purchase_price?: number
          sell_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_prices_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_stock: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          location: string
          ordered: boolean
          ordered_at: string | null
          quantity: number
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
          ordered?: boolean
          ordered_at?: string | null
          quantity?: number
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
          ordered?: boolean
          ordered_at?: string | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_stock_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_transactions: {
        Row: {
          created_at: string
          created_by: string | null
          from_location: string | null
          id: string
          inventory_id: string
          notes: string | null
          quantity: number
          supplier_id: string | null
          to_location: string | null
          type: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          from_location?: string | null
          id?: string
          inventory_id: string
          notes?: string | null
          quantity: number
          supplier_id?: string | null
          to_location?: string | null
          type: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          from_location?: string | null
          id?: string
          inventory_id?: string
          notes?: string | null
          quantity?: number
          supplier_id?: string | null
          to_location?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string | null
          city: string | null
          country_code: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          postal_code: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          postal_code?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          postal_code?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      lost_customer_reasons: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      lost_customers: {
        Row: {
          created_at: string
          id: string
          inventory_id: string | null
          list_price: number
          location: string | null
          pos_button_id: string | null
          product_name: string
          reason: string
          registered_by: string | null
          registered_by_email: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          list_price?: number
          location?: string | null
          pos_button_id?: string | null
          product_name: string
          reason: string
          registered_by?: string | null
          registered_by_email?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          list_price?: number
          location?: string | null
          pos_button_id?: string | null
          product_name?: string
          reason?: string
          registered_by?: string | null
          registered_by_email?: string | null
        }
        Relationships: []
      }
      pos_buttons: {
        Row: {
          color: string | null
          created_at: string
          group_cols: number
          group_label: string | null
          id: string
          inventory_id: string | null
          is_active: boolean
          label: string
          model_placement: string
          price: number
          product_name: string
          section_id: string
          size: string
          sort_order: number
          tab_id: string | null
          updated_at: string
          use_inventory_price: boolean
        }
        Insert: {
          color?: string | null
          created_at?: string
          group_cols?: number
          group_label?: string | null
          id?: string
          inventory_id?: string | null
          is_active?: boolean
          label: string
          model_placement?: string
          price?: number
          product_name: string
          section_id: string
          size?: string
          sort_order?: number
          tab_id?: string | null
          updated_at?: string
          use_inventory_price?: boolean
        }
        Update: {
          color?: string | null
          created_at?: string
          group_cols?: number
          group_label?: string | null
          id?: string
          inventory_id?: string | null
          is_active?: boolean
          label?: string
          model_placement?: string
          price?: number
          product_name?: string
          section_id?: string
          size?: string
          sort_order?: number
          tab_id?: string | null
          updated_at?: string
          use_inventory_price?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "pos_buttons_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "pos_sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_buttons_tab_id_fkey"
            columns: ["tab_id"]
            isOneToOne: false
            referencedRelation: "pos_section_tabs"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_section_tabs: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          model_label: string | null
          model_options: string[] | null
          section_id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          section_id: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          section_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_section_tabs_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "pos_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_sections: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          model_label: string | null
          model_options: string[] | null
          sort_order: number
          title: string
          updated_at: string
          width: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          sort_order?: number
          title: string
          updated_at?: string
          width?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          sort_order?: number
          title?: string
          updated_at?: string
          width?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          parent_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_locations: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          location: string
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_locations_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          variant_type: string
          variant_value: string
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          variant_type: string
          variant_value: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          variant_type?: string
          variant_value?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_images: {
        Row: {
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          id: string
          is_internal: boolean
          repair_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          id?: string
          is_internal?: boolean
          repair_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          id?: string
          is_internal?: boolean
          repair_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_images_repair_id_fkey"
            columns: ["repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_parts: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          quantity: number
          repair_id: string
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          quantity?: number
          repair_id: string
          unit_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          quantity?: number
          repair_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "repair_parts_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_parts_repair_id_fkey"
            columns: ["repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_status_history: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_email: string | null
          forwarded_to_location: string | null
          id: string
          note: string | null
          repair_id: string
          status: number
          visible_to_customer: boolean
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          forwarded_to_location?: string | null
          id?: string
          note?: string | null
          repair_id: string
          status: number
          visible_to_customer?: boolean
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          forwarded_to_location?: string | null
          id?: string
          note?: string | null
          repair_id?: string
          status?: number
          visible_to_customer?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "repair_status_history_repair_id_fkey"
            columns: ["repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
        ]
      }
      repairs: {
        Row: {
          brand_model: string
          created_at: string
          customer_name: string
          device_type: Database["public"]["Enums"]["device_type"]
          estimated_price: string | null
          forwarded: boolean
          forwarded_from: string | null
          forwarded_to: string | null
          id: string
          internal_notes: string | null
          location: string
          phone_number: string
          preferred_time: string | null
          problem_description: string
          reference_number: string
          status: number
          technician_name: string | null
          technician_notes: string | null
          updated_at: string
        }
        Insert: {
          brand_model: string
          created_at?: string
          customer_name: string
          device_type: Database["public"]["Enums"]["device_type"]
          estimated_price?: string | null
          forwarded?: boolean
          forwarded_from?: string | null
          forwarded_to?: string | null
          id?: string
          internal_notes?: string | null
          location?: string
          phone_number: string
          preferred_time?: string | null
          problem_description: string
          reference_number: string
          status?: number
          technician_name?: string | null
          technician_notes?: string | null
          updated_at?: string
        }
        Update: {
          brand_model?: string
          created_at?: string
          customer_name?: string
          device_type?: Database["public"]["Enums"]["device_type"]
          estimated_price?: string | null
          forwarded?: boolean
          forwarded_from?: string | null
          forwarded_to?: string | null
          id?: string
          internal_notes?: string | null
          location?: string
          phone_number?: string
          preferred_time?: string | null
          problem_description?: string
          reference_number?: string
          status?: number
          technician_name?: string | null
          technician_notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      store_hours: {
        Row: {
          close_time: string | null
          created_at: string
          day_of_week: number
          id: string
          is_closed: boolean
          location: string
          open_time: string | null
          updated_at: string
        }
        Insert: {
          close_time?: string | null
          created_at?: string
          day_of_week: number
          id?: string
          is_closed?: boolean
          location: string
          open_time?: string | null
          updated_at?: string
        }
        Update: {
          close_time?: string | null
          created_at?: string
          day_of_week?: number
          id?: string
          is_closed?: boolean
          location?: string
          open_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          org_number: string | null
          phone: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          org_number?: string | null
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          org_number?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          force_password_change: boolean
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          force_password_change?: boolean
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          force_password_change?: boolean
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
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
      device_type: "mobil" | "PC" | "nettbrett" | "smartklokke"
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
      device_type: ["mobil", "PC", "nettbrett", "smartklokke"],
    },
  },
} as const
