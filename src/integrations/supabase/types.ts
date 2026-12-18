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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      abandoned_carts: {
        Row: {
          cart_token: string
          cart_value: number
          checkout_started_at: string | null
          created_at: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string
          item_count: number
          items: NonNullable<Json>
          last_activity_at: string
          order_id: string | null
          purchased_at: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cart_token: string
          cart_value?: number
          checkout_started_at?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          item_count?: number
          items?: NonNullable<Json>
          last_activity_at?: string
          order_id?: string | null
          purchased_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cart_token?: string
          cart_value?: number
          checkout_started_at?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          item_count?: number
          items?: NonNullable<Json>
          last_activity_at?: string
          order_id?: string | null
          purchased_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "abandoned_carts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      addresses: {
        Row: {
          address_line1: string
          address_line2: string | null
          city: string
          country: string
          created_at: string | null
          full_name: string
          id: string
          is_default: boolean | null
          phone: string
          postal_code: string
          state: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_line1: string
          address_line2?: string | null
          city: string
          country?: string
          created_at?: string | null
          full_name: string
          id?: string
          is_default?: boolean | null
          phone: string
          postal_code: string
          state: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          city?: string
          country?: string
          created_at?: string | null
          full_name?: string
          id?: string
          is_default?: boolean | null
          phone?: string
          postal_code?: string
          state?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          image_url: string
          is_active: boolean | null
          link_url: string | null
          subtitle: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          featured_label: string | null
          icon_name: string
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          is_master: boolean
          name: string
          parent_id: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          featured_label?: string | null
          icon_name?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          is_master?: boolean
          name: string
          parent_id?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          featured_label?: string | null
          icon_name?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          is_master?: boolean
          name?: string
          parent_id?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          conversation_id: string
          created_at: string | null
          id: string
          images: string[] | null
          is_read: boolean | null
          message: string
          sender_id: string
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string | null
          id?: string
          images?: string[] | null
          is_read?: boolean | null
          message: string
          sender_id: string
          sender_type: string
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          id?: string
          images?: string[] | null
          is_read?: boolean | null
          message?: string
          sender_id?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      collaborator_commissions: {
        Row: {
          collaborator_email: string
          commission_amount: number
          commission_percent: number
          coupon_code: string
          coupon_id: string | null
          created_at: string
          id: string
          order_amount: number
          order_id: string
          paid_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collaborator_email: string
          commission_amount?: number
          commission_percent?: number
          coupon_code: string
          coupon_id?: string | null
          created_at?: string
          id?: string
          order_amount?: number
          order_id: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          collaborator_email?: string
          commission_amount?: number
          commission_percent?: number
          coupon_code?: string
          coupon_id?: string | null
          created_at?: string
          id?: string
          order_amount?: number
          order_id?: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collaborator_commissions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collaborator_commissions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string | null
          customer_email: string | null
          customer_id: string
          customer_name: string | null
          id: string
          product_id: number | null
          status: string | null
          subject: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_email?: string | null
          customer_id: string
          customer_name?: string | null
          id?: string
          product_id?: number | null
          status?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_email?: string | null
          customer_id?: string
          customer_name?: string | null
          id?: string
          product_id?: number | null
          status?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          approval_status: string
          auto_apply: boolean
          code: string
          collaborator_email: string | null
          collaborator_name: string | null
          commission_percent: number
          created_at: string | null
          discount_percent: number
          expiry_date: string
          id: string
          is_active: boolean | null
          is_public: boolean
          min_amount: number | null
          min_quantity: number
          partner_id: string | null
          updated_at: string | null
          usage_limit_per_user: number | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          auto_apply?: boolean
          code: string
          collaborator_email?: string | null
          collaborator_name?: string | null
          commission_percent?: number
          created_at?: string | null
          discount_percent: number
          expiry_date: string
          id?: string
          is_active?: boolean | null
          is_public?: boolean
          min_amount?: number | null
          min_quantity?: number
          partner_id?: string | null
          updated_at?: string | null
          usage_limit_per_user?: number | null
        }
        Update: {
          approval_status?: string
          auto_apply?: boolean
          code?: string
          collaborator_email?: string | null
          collaborator_name?: string | null
          commission_percent?: number
          created_at?: string | null
          discount_percent?: number
          expiry_date?: string
          id?: string
          is_active?: boolean | null
          is_public?: boolean
          min_amount?: number | null
          min_quantity?: number
          partner_id?: string | null
          updated_at?: string | null
          usage_limit_per_user?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "coupons_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_rates: {
        Row: {
          amount: number
          country_code: string
          country_name: string
          free_above: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          country_code: string
          country_name: string
          free_above?: number | null
          updated_at?: string
        }
        Update: {
          amount?: number
          country_code?: string
          country_name?: string
          free_above?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          price: number
          product_id: number
          quantity: number
          selected_size: string | null
          size_measurements: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          price: number
          product_id: number
          quantity: number
          selected_size?: string | null
          size_measurements?: Json | null
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          price?: number
          product_id?: number
          quantity?: number
          selected_size?: string | null
          size_measurements?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          coupon_code: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          discount_percent: number | null
          final_amount: number | null
          guest_token: string | null
          id: string
          inventory_deducted: boolean
          order_number: string | null
          paid_at: string | null
          payment_method: string | null
          payment_status: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          refund_amount: number | null
          refund_notes: string | null
          refund_status: string | null
          return_product_ok: boolean | null
          return_product_received: boolean | null
          shipping_address_id: string | null
          shipping_address_text: string | null
          shipping_amount: number | null
          shipping_company: string | null
          shipping_country: string | null
          shipping_id: string | null
          shipping_pincode: string | null
          status: string
          stock_restored: boolean
          total_amount: number
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          discount_percent?: number | null
          final_amount?: number | null
          guest_token?: string | null
          id?: string
          inventory_deducted?: boolean
          order_number?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          refund_amount?: number | null
          refund_notes?: string | null
          refund_status?: string | null
          return_product_ok?: boolean | null
          return_product_received?: boolean | null
          shipping_address_id?: string | null
          shipping_address_text?: string | null
          shipping_amount?: number | null
          shipping_company?: string | null
          shipping_country?: string | null
          shipping_id?: string | null
          shipping_pincode?: string | null
          status?: string
          stock_restored?: boolean
          total_amount: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          discount_percent?: number | null
          final_amount?: number | null
          guest_token?: string | null
          id?: string
          inventory_deducted?: boolean
          order_number?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          refund_amount?: number | null
          refund_notes?: string | null
          refund_status?: string | null
          return_product_ok?: boolean | null
          return_product_received?: boolean | null
          shipping_address_id?: string | null
          shipping_address_text?: string | null
          shipping_amount?: number | null
          shipping_company?: string | null
          shipping_country?: string | null
          shipping_id?: string | null
          shipping_pincode?: string | null
          status?: string
          stock_restored?: boolean
          total_amount?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_shipping_address_id_fkey"
            columns: ["shipping_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_applications: {
        Row: {
          additional_notes: string | null
          brand_name: string
          business_category: string
          business_description: string
          catalogue_path: string | null
          catalogue_url: string | null
          commission_percentage: number
          created_at: string
          email: string
          expected_products: number | null
          gst_info: string | null
          id: string
          instagram: string | null
          internal_notes: string | null
          location: string
          logo_path: string | null
          logo_url: string | null
          owner_name: string
          phone: string
          products_sold: string | null
          return_policy: string | null
          shipping_info: string | null
          size_editing_allowed: boolean
          status: string
          updated_at: string
          website: string | null
          why_partner: string | null
        }
        ComputedFields: never
        Insert: {
          additional_notes?: string | null
          brand_name: string
          business_category: string
          business_description: string
          catalogue_path?: string | null
          catalogue_url?: string | null
          commission_percentage?: number
          created_at?: string
          email: string
          expected_products?: number | null
          gst_info?: string | null
          id?: string
          instagram?: string | null
          internal_notes?: string | null
          location: string
          logo_path?: string | null
          logo_url?: string | null
          owner_name: string
          phone: string
          products_sold?: string | null
          return_policy?: string | null
          shipping_info?: string | null
          size_editing_allowed?: boolean
          status?: string
          updated_at?: string
          website?: string | null
          why_partner?: string | null
        }
        Update: {
          additional_notes?: string | null
          brand_name?: string
          business_category?: string
          business_description?: string
          catalogue_path?: string | null
          catalogue_url?: string | null
          commission_percentage?: number
          created_at?: string
          email?: string
          expected_products?: number | null
          gst_info?: string | null
          id?: string
          instagram?: string | null
          internal_notes?: string | null
          location?: string
          logo_path?: string | null
          logo_url?: string | null
          owner_name?: string
          phone?: string
          products_sold?: string | null
          return_policy?: string | null
          shipping_info?: string | null
          size_editing_allowed?: boolean
          status?: string
          updated_at?: string
          website?: string | null
          why_partner?: string | null
        }
        Relationships: []
      }
      partner_payouts: {
        Row: {
          amount: number
          created_at: string
          id: string
          notes: string | null
          paid_at: string
          partner_id: string
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string
          partner_id: string
          reference?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string
          partner_id?: string
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_payouts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_product_pricing: {
        Row: {
          commission_amount: number
          commission_percentage: number
          commission_type: string
          commission_value: number | null
          customer_final_price: number
          partner_base_price: number
          partner_earnings: number
          partner_id: string
          product_id: number
          updated_at: string
          vastra_earnings: number
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          commission_percentage: number
          commission_type?: string
          commission_value?: number | null
          customer_final_price: number
          partner_base_price: number
          partner_earnings: number
          partner_id: string
          product_id: number
          updated_at?: string
          vastra_earnings: number
        }
        Update: {
          commission_amount?: number
          commission_percentage?: number
          commission_type?: string
          commission_value?: number | null
          customer_final_price?: number
          partner_base_price?: number
          partner_earnings?: number
          partner_id?: string
          product_id?: number
          updated_at?: string
          vastra_earnings?: number
        }
        Relationships: [
          {
            foreignKeyName: "partner_product_pricing_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_product_pricing_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_sales: {
        Row: {
          commission_amount: number
          commission_percentage: number
          created_at: string
          customer_final_price: number
          id: string
          order_id: string
          order_item_id: string
          partner_base_price: number
          partner_earnings: number
          partner_id: string
          product_id: number
          quantity: number
          vastra_earnings: number
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          commission_percentage: number
          created_at?: string
          customer_final_price: number
          id?: string
          order_id: string
          order_item_id: string
          partner_base_price: number
          partner_earnings: number
          partner_id: string
          product_id: number
          quantity: number
          vastra_earnings: number
        }
        Update: {
          commission_amount?: number
          commission_percentage?: number
          created_at?: string
          customer_final_price?: number
          id?: string
          order_id?: string
          order_item_id?: string
          partner_base_price?: number
          partner_earnings?: number
          partner_id?: string
          product_id?: number
          quantity?: number
          vastra_earnings?: number
        }
        Relationships: [
          {
            foreignKeyName: "partner_sales_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_sales_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_sales_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      popup_ads: {
        Row: {
          auto_close_seconds: number | null
          created_at: string
          delay_seconds: number
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          is_active: boolean
          link_label: string | null
          link_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_close_seconds?: number | null
          created_at?: string
          delay_seconds?: number
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_label?: string | null
          link_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          auto_close_seconds?: number | null
          created_at?: string
          delay_seconds?: number
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_label?: string | null
          link_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          category_id: string
          created_at: string | null
          id: string
          product_id: number
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string | null
          id?: string
          product_id: number
        }
        Update: {
          category_id?: string
          created_at?: string | null
          id?: string
          product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          approval_notes: string | null
          approval_status: string
          batch_number: number | null
          category_id: string | null
          color: string | null
          created_at: string | null
          description: string | null
          discount_percentage: number
          fabric_type: string | null
          foreign_price: number | null
          id: number
          images: string[] | null
          is_new: boolean | null
          name: string
          occasion: string | null
          partner_id: string | null
          payment_options: string
          price: number
          product_code: string | null
          rating: number | null
          region: string | null
          return_days: number | null
          reviews: number | null
          show_low_stock_badge: boolean
          size_chart: NonNullable<Json>
          sizing_enabled: boolean
          stock_quantity: number | null
          updated_at: string | null
          videos: string[] | null
        }
        ComputedFields: never
        Insert: {
          approval_notes?: string | null
          approval_status?: string
          batch_number?: number | null
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number
          fabric_type?: string | null
          foreign_price?: number | null
          id?: number
          images?: string[] | null
          is_new?: boolean | null
          name: string
          occasion?: string | null
          partner_id?: string | null
          payment_options?: string
          price: number
          product_code?: string | null
          rating?: number | null
          region?: string | null
          return_days?: number | null
          reviews?: number | null
          show_low_stock_badge?: boolean
          size_chart?: NonNullable<Json>
          sizing_enabled?: boolean
          stock_quantity?: number | null
          updated_at?: string | null
          videos?: string[] | null
        }
        Update: {
          approval_notes?: string | null
          approval_status?: string
          batch_number?: number | null
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number
          fabric_type?: string | null
          foreign_price?: number | null
          id?: number
          images?: string[] | null
          is_new?: boolean | null
          name?: string
          occasion?: string | null
          partner_id?: string | null
          payment_options?: string
          price?: number
          product_code?: string | null
          rating?: number | null
          region?: string | null
          return_days?: number | null
          reviews?: number | null
          show_low_stock_badge?: boolean
          size_chart?: NonNullable<Json>
          sizing_enabled?: boolean
          stock_quantity?: number | null
          updated_at?: string | null
          videos?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country_type: string | null
          created_at: string | null
          fit_check_photo: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          country_type?: string | null
          created_at?: string | null
          fit_check_photo?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          country_type?: string | null
          created_at?: string | null
          fit_check_photo?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          order_item_id: string | null
          photos: string[] | null
          product_id: number
          rating: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          order_item_id?: string | null
          photos?: string[] | null
          product_id: number
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          order_item_id?: string | null
          photos?: string[] | null
          product_id?: number
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      size_chart_templates: {
        Row: {
          category_id: string | null
          chart: NonNullable<Json>
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          chart: NonNullable<Json>
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          category_id?: string | null
          chart?: NonNullable<Json>
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "size_chart_templates_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      storefront_presence: {
        Row: {
          last_seen: string
          site: string
          token: string
        }
        ComputedFields: never
        Insert: {
          last_seen?: string
          site: string
          token: string
        }
        Update: {
          last_seen?: string
          site?: string
          token?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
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
      admin_delete_order: {
        Args: { _confirmation: string; _order_id: string }
        Returns: string
      }
      attach_cart_customer: {
        Args: {
          _cart_token: string
          _checkout_started?: boolean
          _customer_email?: string
          _customer_name?: string
          _customer_phone?: string
        }
        Returns: undefined
      }
      contains_contact_info: { Args: { _t: string }; Returns: boolean }
      create_checkout_order: {
        Args: {
          _coupon_code?: string
          _customer_email?: string
          _customer_name?: string
          _customer_phone?: string
          _discount_percent?: number
          _final_amount?: number
          _guest_token?: string
          _items?: Json
          _payment_method?: string
          _pricing_region?: string
          _shipping_address?: string
          _shipping_country?: string
          _shipping_pincode?: string
          _total_amount?: number
        }
        Returns: {
          guest_token: string
          order_id: string
          order_number: string
        }[]
      }
      deduct_confirmed_order_inventory: {
        Args: { _order_id: string }
        Returns: undefined
      }
      delivery_charge: {
        Args: { _country: string; _subtotal: number }
        Returns: number
      }
      get_guest_order: {
        Args: { _guest_token: string; _order_id: string }
        Returns: {
          coupon_code: string
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_percent: number
          final_amount: number
          id: string
          order_number: string
          payment_method: string
          payment_status: string
          status: string
          total_amount: number
        }[]
      }
      get_order_receipt: {
        Args: { _guest_token?: string; _order_id: string }
        Returns: Json
      }
      get_partner_brands: {
        Args: { _ids?: string[] }
        Returns: {
          brand_name: string
          business_description: string
          id: string
          location: string
          logo_path: string
          logo_url: string
        }[]
      }
      get_public_coupon_offers: {
        Args: Record<PropertyKey, never>
        Returns: {
          auto_apply: boolean
          code: string
          discount_percent: number
          expiry_date: string
          min_amount: number
          min_quantity: number
          usage_limit_per_user: number
        }[]
      }
      get_public_coupons: {
        Args: { _cart_total?: number }
        Returns: {
          code: string
          discount_percent: number
          expiry_date: string
          min_amount: number
          usage_limit_per_user: number
        }[]
      }
      get_public_product_reviews: {
        Args: { _product_id: number }
        Returns: {
          comment: string
          created_at: string
          id: string
          photos: string[]
          rating: number
          verified_purchase: boolean
        }[]
      }
      get_storefront_live_activity: { Args: { _site: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_collaborator: { Args: { _email: string }; Returns: boolean }
      is_product_chat_partner: {
        Args: { _conversation_id: string }
        Returns: boolean
      }
      mark_cart_purchased: {
        Args: { _cart_token: string; _order_id: string }
        Returns: undefined
      }
      mark_product_chat_read: {
        Args: { _conversation_id: string }
        Returns: undefined
      }
      partner_application_id: { Args: { _email: string }; Returns: string }
      partner_chat_inbox: {
        Args: Record<PropertyKey, never>
        Returns: {
          customer_name: string
          id: string
          last_message: string
          product_code: string
          product_id: number
          product_image: string
          product_name: string
          status: string
          subject: string
          unread_count: number
          updated_at: string
        }[]
      }
      price_checkout_order: { Args: { _order_id: string }; Returns: undefined }
      record_payment_attempt: {
        Args: { _guest_token: string; _order_id: string; _outcome: string }
        Returns: undefined
      }
      restore_product_stock_for_order: {
        Args: { _order_id: string }
        Returns: undefined
      }
      set_partner_base_price: {
        Args: { _base: number; _product_id: number }
        Returns: number
      }
      set_product_commission: {
        Args: {
          _base: number
          _product_id: number
          _type: string
          _value?: number
        }
        Returns: number
      }
      sync_cart: {
        Args: {
          _cart_token: string
          _cart_value: number
          _item_count: number
          _items: Json
        }
        Returns: undefined
      }
      test_payment_inventory_regression: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      touch_storefront_presence: {
        Args: { _site: string; _token: string }
        Returns: undefined
      }
      user_can_review_product: {
        Args: { _order_item_id: string; _product_id: number; _user_id: string }
        Returns: boolean
      }
      validate_cart_coupon: {
        Args: { _code: string; _customer_email?: string; _items: Json }
        Returns: Json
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
