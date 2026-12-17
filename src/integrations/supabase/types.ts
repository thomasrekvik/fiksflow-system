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
          tenant_id: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          record_id?: string | null
          table_name?: string | null
          tenant_id?: string | null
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
          tenant_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_images: {
        Row: {
          booking_id: string
          created_at: string
          file_name: string
          file_path: string
          id: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          tenant_id?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_images_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_images_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          customer_email: string | null
          customer_name: string
          device_type: string
          id: string
          language: string | null
          location: string
          phone_number: string
          preferred_date: string | null
          preferred_time: string | null
          preferred_time_slot: string | null
          problem_description: string
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_model: string
          cancellation_reason?: string | null
          converted_repair_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          device_type: string
          id?: string
          language?: string | null
          location: string
          phone_number: string
          preferred_date?: string | null
          preferred_time?: string | null
          preferred_time_slot?: string | null
          problem_description: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          brand_model?: string
          cancellation_reason?: string | null
          converted_repair_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          device_type?: string
          id?: string
          language?: string | null
          location?: string
          phone_number?: string
          preferred_date?: string | null
          preferred_time?: string | null
          preferred_time_slot?: string | null
          problem_description?: string
          status?: string
          tenant_id?: string | null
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
          {
            foreignKeyName: "bookings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_location?: string | null
          sender_name: string
          tenant_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_location?: string | null
          sender_name?: string
          tenant_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          accent_color: string | null
          address: string | null
          bank_account: string | null
          billing_address: string | null
          billing_city: string | null
          billing_email: string | null
          billing_mode: string
          billing_postal_code: string | null
          booking_buffer_minutes: number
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
          onboarding_completed: boolean
          org_number: string | null
          phone: string | null
          postal_code: string | null
          primary_color: string | null
          privacy_policy_url: string | null
          repair_number_prefix: string | null
          repair_terms: string | null
          setup_completed: boolean
          sms_price_ore: number
          sms_sender_name: string | null
          tagline: string | null
          tenant_id: string | null
          timezone: string | null
          updated_at: string
          vat_number: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          address?: string | null
          bank_account?: string | null
          billing_address?: string | null
          billing_city?: string | null
          billing_email?: string | null
          billing_mode?: string
          billing_postal_code?: string | null
          booking_buffer_minutes?: number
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
          onboarding_completed?: boolean
          org_number?: string | null
          phone?: string | null
          postal_code?: string | null
          primary_color?: string | null
          privacy_policy_url?: string | null
          repair_number_prefix?: string | null
          repair_terms?: string | null
          setup_completed?: boolean
          sms_price_ore?: number
          sms_sender_name?: string | null
          tagline?: string | null
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          accent_color?: string | null
          address?: string | null
          bank_account?: string | null
          billing_address?: string | null
          billing_city?: string | null
          billing_email?: string | null
          billing_mode?: string
          billing_postal_code?: string | null
          booking_buffer_minutes?: number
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
          onboarding_completed?: boolean
          org_number?: string | null
          phone?: string | null
          postal_code?: string | null
          primary_color?: string | null
          privacy_policy_url?: string | null
          repair_number_prefix?: string | null
          repair_terms?: string | null
          setup_completed?: boolean
          sms_price_ore?: number
          sms_sender_name?: string | null
          tagline?: string | null
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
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
          tenant_id: string | null
          updated_at: string
          warehouse_type: string
          warranty_days: number | null
          warranty_type: string | null
        }
        ComputedFields: never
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
          tenant_id?: string | null
          updated_at?: string
          warehouse_type?: string
          warranty_days?: number | null
          warranty_type?: string | null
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
          tenant_id?: string | null
          updated_at?: string
          warehouse_type?: string
          warranty_days?: number | null
          warranty_type?: string | null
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
          {
            foreignKeyName: "inventory_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          count_id: string
          counted_quantity?: number | null
          created_at?: string
          discrepancy?: never
          id?: string
          inventory_id: string
          product_name: string
          system_quantity?: number
          tenant_id?: string | null
        }
        Update: {
          count_id?: string
          counted_quantity?: number | null
          created_at?: string
          discrepancy?: never
          id?: string
          inventory_id?: string
          product_name?: string
          system_quantity?: number
          tenant_id?: string | null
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
          {
            foreignKeyName: "inventory_count_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
        }
        ComputedFields: never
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
          tenant_id?: string | null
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
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_counts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_prices: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          location: string
          purchase_price: number
          sell_price: number
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
          purchase_price?: number
          sell_price?: number
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
          purchase_price?: number
          sell_price?: number
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_prices_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_prices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
          ordered?: boolean
          ordered_at?: string | null
          quantity?: number
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
          ordered?: boolean
          ordered_at?: string | null
          quantity?: number
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_stock_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_stock_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          to_location: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          from_location?: string | null
          id?: string
          inventory_id: string
          notes?: string | null
          quantity: number
          supplier_id?: string | null
          tenant_id?: string | null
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
          tenant_id?: string | null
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
          {
            foreignKeyName: "inventory_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          created_at: string
          description: string
          id: string
          invoice_id: string
          location_name: string | null
          quantity: number
          sort_order: number
          total_ore: number
          unit_price_ore: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          location_name?: string | null
          quantity?: number
          sort_order?: number
          total_ore?: number
          unit_price_ore?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          location_name?: string | null
          quantity?: number
          sort_order?: number
          total_ore?: number
          unit_price_ore?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          billing_mode: string
          created_at: string
          currency: string
          due_date: string
          ehf_url: string | null
          id: string
          internal_note: string | null
          invoice_number: string | null
          issue_date: string
          last_reminder_at: string | null
          location_name: string | null
          notes: string | null
          paid_at: string | null
          pdf_url: string | null
          period_end: string
          period_start: string
          reminder_count: number
          reminder_fee_ore: number
          sent_at: string | null
          status: string
          subtotal_ore: number
          tenant_id: string
          total_ore: number
          updated_at: string
          vat_ore: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          billing_mode?: string
          created_at?: string
          currency?: string
          due_date?: string
          ehf_url?: string | null
          id?: string
          internal_note?: string | null
          invoice_number?: string | null
          issue_date?: string
          last_reminder_at?: string | null
          location_name?: string | null
          notes?: string | null
          paid_at?: string | null
          pdf_url?: string | null
          period_end: string
          period_start: string
          reminder_count?: number
          reminder_fee_ore?: number
          sent_at?: string | null
          status?: string
          subtotal_ore?: number
          tenant_id: string
          total_ore?: number
          updated_at?: string
          vat_ore?: number
          vat_rate?: number
        }
        Update: {
          billing_mode?: string
          created_at?: string
          currency?: string
          due_date?: string
          ehf_url?: string | null
          id?: string
          internal_note?: string | null
          invoice_number?: string | null
          issue_date?: string
          last_reminder_at?: string | null
          location_name?: string | null
          notes?: string | null
          paid_at?: string | null
          pdf_url?: string | null
          period_end?: string
          period_start?: string
          reminder_count?: number
          reminder_fee_ore?: number
          sent_at?: string | null
          status?: string
          subtotal_ore?: number
          tenant_id?: string
          total_ore?: number
          updated_at?: string
          vat_ore?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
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
          tenant_id?: string | null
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
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "locations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      lost_customer_reasons: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lost_customer_reasons_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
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
          tenant_id: string | null
        }
        ComputedFields: never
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
          tenant_id?: string | null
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
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lost_customers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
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
          tenant_id: string | null
          updated_at: string
          use_inventory_price: boolean
        }
        ComputedFields: never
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
          tenant_id?: string | null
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
          tenant_id?: string | null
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
          {
            foreignKeyName: "pos_buttons_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          section_id: string
          sort_order?: number
          tenant_id?: string | null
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
          tenant_id?: string | null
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
          {
            foreignKeyName: "pos_section_tabs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          title: string
          updated_at: string
          width: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          model_label?: string | null
          model_options?: string[] | null
          sort_order?: number
          tenant_id?: string | null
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
          tenant_id?: string | null
          title?: string
          updated_at?: string
          width?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_sections_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          parent_id: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          parent_id?: string | null
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          location: string
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          location?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_locations_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_locations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          tenant_id: string | null
          variant_type: string
          variant_value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          tenant_id?: string | null
          variant_type: string
          variant_value: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          tenant_id?: string | null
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
          {
            foreignKeyName: "product_variants_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          id?: string
          is_internal?: boolean
          repair_id: string
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          id?: string
          is_internal?: boolean
          repair_id?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repair_images_repair_id_fkey"
            columns: ["repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_images_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          quantity?: number
          repair_id: string
          tenant_id?: string | null
          unit_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          quantity?: number
          repair_id?: string
          tenant_id?: string | null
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
          {
            foreignKeyName: "repair_parts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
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
          tenant_id: string | null
          visible_to_customer: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          forwarded_to_location?: string | null
          id?: string
          note?: string | null
          repair_id: string
          status: number
          tenant_id?: string | null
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
          tenant_id?: string | null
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
          {
            foreignKeyName: "repair_status_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      repairs: {
        Row: {
          brand_model: string
          created_at: string
          customer_email: string | null
          customer_name: string
          device_marks: string | null
          device_passcode: string | null
          device_type: Database["public"]["Enums"]["device_type"]
          estimated_price: string | null
          forwarded: boolean
          forwarded_from: string | null
          forwarded_to: string | null
          id: string
          imei: string | null
          imei_unreadable: boolean
          internal_notes: string | null
          language: string | null
          location: string
          phone_number: string
          preferred_time: string | null
          problem_description: string
          reference_number: string
          status: number
          technician_name: string | null
          technician_notes: string | null
          tenant_id: string | null
          updated_at: string
          warranty_days: number | null
          warranty_type: string | null
        }
        ComputedFields: never
        Insert: {
          brand_model: string
          created_at?: string
          customer_email?: string | null
          customer_name: string
          device_marks?: string | null
          device_passcode?: string | null
          device_type: Database["public"]["Enums"]["device_type"]
          estimated_price?: string | null
          forwarded?: boolean
          forwarded_from?: string | null
          forwarded_to?: string | null
          id?: string
          imei?: string | null
          imei_unreadable?: boolean
          internal_notes?: string | null
          language?: string | null
          location?: string
          phone_number: string
          preferred_time?: string | null
          problem_description: string
          reference_number: string
          status?: number
          technician_name?: string | null
          technician_notes?: string | null
          tenant_id?: string | null
          updated_at?: string
          warranty_days?: number | null
          warranty_type?: string | null
        }
        Update: {
          brand_model?: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          device_marks?: string | null
          device_passcode?: string | null
          device_type?: Database["public"]["Enums"]["device_type"]
          estimated_price?: string | null
          forwarded?: boolean
          forwarded_from?: string | null
          forwarded_to?: string | null
          id?: string
          imei?: string | null
          imei_unreadable?: boolean
          internal_notes?: string | null
          language?: string | null
          location?: string
          phone_number?: string
          preferred_time?: string | null
          problem_description?: string
          reference_number?: string
          status?: number
          technician_name?: string | null
          technician_notes?: string | null
          tenant_id?: string | null
          updated_at?: string
          warranty_days?: number | null
          warranty_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repairs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      signups: {
        Row: {
          company_name: string
          contact_name: string
          contacted_at: string | null
          converted_at: string | null
          converted_tenant_id: string | null
          created_at: string
          email: string
          id: string
          internal_note: string | null
          message: string | null
          num_locations: number
          org_number: string | null
          phone: string | null
          source: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          contact_name: string
          contacted_at?: string | null
          converted_at?: string | null
          converted_tenant_id?: string | null
          created_at?: string
          email: string
          id?: string
          internal_note?: string | null
          message?: string | null
          num_locations?: number
          org_number?: string | null
          phone?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_name?: string
          contact_name?: string
          contacted_at?: string | null
          converted_at?: string | null
          converted_tenant_id?: string | null
          created_at?: string
          email?: string
          id?: string
          internal_note?: string | null
          message?: string | null
          num_locations?: number
          org_number?: string | null
          phone?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "signups_converted_tenant_id_fkey"
            columns: ["converted_tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message: string
          price_ore: number
          recipient_phone: string
          repair_id: string | null
          status: string
          tenant_id: string | null
          triggered_by_status: number | null
          twilio_message_sid: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message: string
          price_ore?: number
          recipient_phone: string
          repair_id?: string | null
          status?: string
          tenant_id?: string | null
          triggered_by_status?: number | null
          twilio_message_sid?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message?: string
          price_ore?: number
          recipient_phone?: string
          repair_id?: string | null
          status?: string
          tenant_id?: string | null
          triggered_by_status?: number | null
          twilio_message_sid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_send_log_repair_id_fkey"
            columns: ["repair_id"]
            isOneToOne: false
            referencedRelation: "repairs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_send_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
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
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          close_time?: string | null
          created_at?: string
          day_of_week: number
          id?: string
          is_closed?: boolean
          location: string
          open_time?: string | null
          tenant_id?: string | null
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
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_hours_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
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
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          org_number?: string | null
          phone?: string | null
          tenant_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          org_number?: string | null
          phone?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tenants: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          created_at: string
          discount_label: string | null
          discount_type: string
          discount_value: number
          id: string
          name: string
          plan: string
          slug: string | null
          status: string
          subscription_price_ore: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          discount_label?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          name: string
          plan?: string
          slug?: string | null
          status?: string
          subscription_price_ore?: number
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          discount_label?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          name?: string
          plan?: string
          slug?: string | null
          status?: string
          subscription_price_ore?: number
          updated_at?: string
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
          language: string | null
          phone: string | null
          tenant_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          force_password_change?: boolean
          id?: string
          language?: string | null
          phone?: string | null
          tenant_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          force_password_change?: boolean
          id?: string
          language?: string | null
          phone?: string | null
          tenant_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_user_tenant_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_superadmin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user" | "superadmin"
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
      app_role: ["admin", "user", "superadmin"],
      device_type: ["mobil", "PC", "nettbrett", "smartklokke"],
    },
  },
} as const
