export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string | null
          contact_mechanism_id: string
          country_code: string | null
          created_at: string | null
          line1: string
          line2: string | null
          postal_code: string | null
          region: string | null
          updated_at: string | null
        }
        Insert: {
          city?: string | null
          contact_mechanism_id: string
          country_code?: string | null
          created_at?: string | null
          line1: string
          line2?: string | null
          postal_code?: string | null
          region?: string | null
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          contact_mechanism_id?: string
          country_code?: string | null
          created_at?: string | null
          line1?: string
          line2?: string | null
          postal_code?: string | null
          region?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "addresses_contact_mechanism_id_fkey"
            columns: ["contact_mechanism_id"]
            isOneToOne: true
            referencedRelation: "contact_mechanism"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_mechanism: {
        Row: {
          created_at: string | null
          id: string
          kind: Database["public"]["Enums"]["ContactKind"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["ContactKind"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["ContactKind"]
          updated_at?: string | null
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          code: string
          created_at: string | null
          discount_id: string
          id: string
          is_case_sensitive: boolean
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          discount_id: string
          id?: string
          is_case_sensitive?: boolean
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          discount_id?: string
          id?: string
          is_case_sensitive?: boolean
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_codes_discount_id_fkey"
            columns: ["discount_id"]
            isOneToOne: false
            referencedRelation: "discounts"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_locations: {
        Row: {
          created_at: string | null
          discount_id: string
          id: string
          location_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          discount_id: string
          id?: string
          location_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          discount_id?: string
          id?: string
          location_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_locations_discount_id_fkey"
            columns: ["discount_id"]
            isOneToOne: false
            referencedRelation: "discounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
        ]
      }
      discount_redemptions: {
        Row: {
          amount_off: number
          code_id: string | null
          created_at: string | null
          currency: string | null
          discount_id: string
          id: string
          location_id: string | null
          order_id: string | null
          organization_party_id: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount_off: number
          code_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_id: string
          id?: string
          location_id?: string | null
          order_id?: string | null
          organization_party_id: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount_off?: number
          code_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_id?: string
          id?: string
          location_id?: string | null
          order_id?: string | null
          organization_party_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_redemptions_discount_id_fkey"
            columns: ["discount_id"]
            isOneToOne: false
            referencedRelation: "discounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_redemptions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "discount_redemptions_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
        ]
      }
      discount_targets: {
        Row: {
          category_id: string | null
          created_at: string | null
          discount_id: string
          id: string
          kind: Database["public"]["Enums"]["DiscountTargetKind"]
          product_id: string | null
          variant_id: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          discount_id: string
          id?: string
          kind: Database["public"]["Enums"]["DiscountTargetKind"]
          product_id?: string | null
          variant_id?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          discount_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["DiscountTargetKind"]
          product_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_targets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_targets_discount_id_fkey"
            columns: ["discount_id"]
            isOneToOne: false
            referencedRelation: "discounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_targets_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_targets_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      discounts: {
        Row: {
          created_at: string | null
          currency: string | null
          description: string | null
          ends_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          max_uses_per_user: number | null
          name: string
          organization_party_id: string
          stackable: boolean
          starts_at: string | null
          type: Database["public"]["Enums"]["DiscountType"]
          updated_at: string | null
          value: number
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          max_uses_per_user?: number | null
          name: string
          organization_party_id: string
          stackable?: boolean
          starts_at?: string | null
          type: Database["public"]["Enums"]["DiscountType"]
          updated_at?: string | null
          value: number
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          max_uses_per_user?: number | null
          name?: string
          organization_party_id?: string
          stackable?: boolean
          starts_at?: string | null
          type?: Database["public"]["Enums"]["DiscountType"]
          updated_at?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "discounts_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
        ]
      }
      emails: {
        Row: {
          address: string
          contact_mechanism_id: string
          created_at: string | null
          is_verified: boolean | null
          updated_at: string | null
        }
        Insert: {
          address: string
          contact_mechanism_id: string
          created_at?: string | null
          is_verified?: boolean | null
          updated_at?: string | null
        }
        Update: {
          address?: string
          contact_mechanism_id?: string
          created_at?: string | null
          is_verified?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emails_contact_mechanism_id_fkey"
            columns: ["contact_mechanism_id"]
            isOneToOne: true
            referencedRelation: "contact_mechanism"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_levels: {
        Row: {
          location_id: string
          on_hand: number
          updated_at: string
          variant_id: string
        }
        Insert: {
          location_id: string
          on_hand?: number
          updated_at?: string
          variant_id: string
        }
        Update: {
          location_id?: string
          on_hand?: number
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_levels_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "inventory_levels_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      location_price_overrides: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string
          effective_at: string | null
          id: string
          location_id: string
          updated_at: string | null
          variant_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string | null
          currency?: string
          effective_at?: string | null
          id?: string
          location_id: string
          updated_at?: string | null
          variant_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string
          effective_at?: string | null
          id?: string
          location_id?: string
          updated_at?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_price_overrides_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "location_price_overrides_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      location_variant_catalog: {
        Row: {
          created_at: string | null
          is_active: boolean
          location_id: string
          updated_at: string | null
          variant_id: string
        }
        Insert: {
          created_at?: string | null
          is_active?: boolean
          location_id: string
          updated_at?: string | null
          variant_id: string
        }
        Update: {
          created_at?: string | null
          is_active?: boolean
          location_id?: string
          updated_at?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_variant_catalog_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "location_variant_catalog_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          code: string | null
          created_at: string | null
          is_public: boolean
          kind: Database["public"]["Enums"]["LocationKind"]
          name: string
          organization_party_id: string
          party_id: string
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          code?: string | null
          created_at?: string | null
          is_public?: boolean
          kind?: Database["public"]["Enums"]["LocationKind"]
          name: string
          organization_party_id: string
          party_id: string
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string | null
          is_public?: boolean
          kind?: Database["public"]["Enums"]["LocationKind"]
          name?: string
          organization_party_id?: string
          party_id?: string
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "locations_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: true
            referencedRelation: "party"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          default_currency: string
          founded_on: string | null
          legal_name: string
          locale: string | null
          metadata: Json | null
          notes: string | null
          party_id: string
          tax_id: string | null
          timezone: string | null
          trade_name: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          created_at?: string | null
          default_currency?: string
          founded_on?: string | null
          legal_name: string
          locale?: string | null
          metadata?: Json | null
          notes?: string | null
          party_id: string
          tax_id?: string | null
          timezone?: string | null
          trade_name?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          created_at?: string | null
          default_currency?: string
          founded_on?: string | null
          legal_name?: string
          locale?: string | null
          metadata?: Json | null
          notes?: string | null
          party_id?: string
          tax_id?: string | null
          timezone?: string | null
          trade_name?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: true
            referencedRelation: "party"
            referencedColumns: ["id"]
          },
        ]
      }
      party: {
        Row: {
          created_at: string | null
          id: string
          kind: Database["public"]["Enums"]["PartyKind"]
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["PartyKind"]
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["PartyKind"]
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      party_contact: {
        Row: {
          contact_mechanism_id: string
          created_at: string | null
          id: string
          is_primary: boolean | null
          label: string | null
          party_id: string
          updated_at: string | null
        }
        Insert: {
          contact_mechanism_id: string
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          label?: string | null
          party_id: string
          updated_at?: string | null
        }
        Update: {
          contact_mechanism_id?: string
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          label?: string | null
          party_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "party_contact_contact_mechanism_id_fkey"
            columns: ["contact_mechanism_id"]
            isOneToOne: false
            referencedRelation: "contact_mechanism"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "party_contact_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "party"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          id: string
          resource: string
          scope: Database["public"]["Enums"]["PermissionScope"]
          slug: string
        }
        Insert: {
          action: string
          id?: string
          resource: string
          scope?: Database["public"]["Enums"]["PermissionScope"]
          slug: string
        }
        Update: {
          action?: string
          id?: string
          resource?: string
          scope?: Database["public"]["Enums"]["PermissionScope"]
          slug?: string
        }
        Relationships: []
      }
      persons: {
        Row: {
          avatar_url: string | null
          birthdate: string | null
          created_at: string | null
          first_name: string | null
          gender: string | null
          last_name: string | null
          middle_name: string | null
          party_id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          birthdate?: string | null
          created_at?: string | null
          first_name?: string | null
          gender?: string | null
          last_name?: string | null
          middle_name?: string | null
          party_id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          birthdate?: string | null
          created_at?: string | null
          first_name?: string | null
          gender?: string | null
          last_name?: string | null
          middle_name?: string | null
          party_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "persons_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: true
            referencedRelation: "party"
            referencedColumns: ["id"]
          },
        ]
      }
      phones: {
        Row: {
          contact_mechanism_id: string
          country_code: string | null
          created_at: string | null
          ext: string | null
          is_verified: boolean | null
          number: string
          updated_at: string | null
        }
        Insert: {
          contact_mechanism_id: string
          country_code?: string | null
          created_at?: string | null
          ext?: string | null
          is_verified?: boolean | null
          number: string
          updated_at?: string | null
        }
        Update: {
          contact_mechanism_id?: string
          country_code?: string | null
          created_at?: string | null
          ext?: string | null
          is_verified?: boolean | null
          number?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "phones_contact_mechanism_id_fkey"
            columns: ["contact_mechanism_id"]
            isOneToOne: true
            referencedRelation: "contact_mechanism"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          organization_party_id: string
          parent_id: string | null
          slug: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          organization_party_id: string
          parent_id?: string | null
          slug: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          organization_party_id?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_category_map: {
        Row: {
          category_id: string
          created_at: string | null
          product_id: string
        }
        Insert: {
          category_id: string
          created_at?: string | null
          product_id: string
        }
        Update: {
          category_id?: string
          created_at?: string | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_category_map_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_category_map_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variant_prices: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string
          effective_at: string | null
          id: string
          organization_party_id: string
          tax_included: boolean
          updated_at: string | null
          variant_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string | null
          currency?: string
          effective_at?: string | null
          id?: string
          organization_party_id: string
          tax_included?: boolean
          updated_at?: string | null
          variant_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string
          effective_at?: string | null
          id?: string
          organization_party_id?: string
          tax_included?: boolean
          updated_at?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_prices_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "product_variant_prices_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: Json | null
          barcode: string | null
          created_at: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          product_id: string
          sku: string
          unit: string
          updated_at: string | null
        }
        Insert: {
          attributes?: Json | null
          barcode?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          product_id: string
          sku: string
          unit?: string
          updated_at?: string | null
        }
        Update: {
          attributes?: Json | null
          barcode?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          product_id?: string
          sku?: string
          unit?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          organization_party_id: string
          slug: string
          tags: Json | null
          updated_at: string | null
        }
        Insert: {
          brand?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          organization_party_id: string
          slug: string
          tags?: Json | null
          updated_at?: string | null
        }
        Update: {
          brand?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          organization_party_id?: string
          slug?: string
          tags?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string | null
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string | null
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string | null
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "v_assignable_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string | null
          id: string
          is_system: boolean
          name: string
          organization_party_id: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_system?: boolean
          name: string
          organization_party_id?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_system?: boolean
          name?: string
          organization_party_id?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roles_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
        ]
      }
      trigger_logs: {
        Row: {
          auth_email: string | null
          auth_user_id: string | null
          happened_at: string | null
          id: number
          note: string | null
        }
        Insert: {
          auth_email?: string | null
          auth_user_id?: string | null
          happened_at?: string | null
          id?: number
          note?: string | null
        }
        Update: {
          auth_email?: string | null
          auth_user_id?: string | null
          happened_at?: string | null
          id?: number
          note?: string | null
        }
        Relationships: []
      }
      user_location_assignments: {
        Row: {
          created_at: string | null
          ended_at: string | null
          id: string
          location_id: string
          membership_id: string
          role_id: string | null
          started_at: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ended_at?: string | null
          id?: string
          location_id: string
          membership_id: string
          role_id?: string | null
          started_at?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ended_at?: string | null
          id?: string
          location_id?: string
          membership_id?: string
          role_id?: string | null
          started_at?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_location_assignments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "user_location_assignments_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "user_organization_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_location_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_location_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "v_assignable_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_organization_memberships: {
        Row: {
          created_at: string | null
          id: string
          joined_at: string | null
          organization_party_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          organization_party_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          organization_party_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_organization_memberships_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
          {
            foreignKeyName: "user_organization_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          can_create_organizations: boolean
          created_at: string | null
          email: string
          id: string
          is_super_admin: boolean
          party_id: string
          updated_at: string | null
        }
        Insert: {
          can_create_organizations?: boolean
          created_at?: string | null
          email: string
          id: string
          is_super_admin?: boolean
          party_id: string
          updated_at?: string | null
        }
        Update: {
          can_create_organizations?: boolean
          created_at?: string | null
          email?: string
          id?: string
          is_super_admin?: boolean
          party_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: true
            referencedRelation: "party"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_assignable_roles: {
        Row: {
          created_at: string | null
          id: string | null
          is_system: boolean | null
          name: string | null
          organization_party_id: string | null
          slug: string | null
          sort_key: number | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roles_organization_party_id_fkey"
            columns: ["organization_party_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["party_id"]
          },
        ]
      }
    }
    Functions: {
      _slugify_from_auth: {
        Args: { email: string; uid: string }
        Returns: string
      }
      _slugify_name: { Args: { name: string }; Returns: string }
      can_read_user_in_shared_location: {
        Args: { p_org: string; p_target: string; p_viewer: string }
        Returns: boolean
      }
      can_select_user_target: {
        Args: { p_target: string; p_viewer: string }
        Returns: boolean
      }
      can_update_user_target: {
        Args: { p_target: string; p_viewer: string }
        Returns: boolean
      }
      can_write_user_in_shared_location: {
        Args: { p_org: string; p_target: string; p_viewer: string }
        Returns: boolean
      }
      create_location: {
        Args: {
          p_code?: string
          p_is_public?: boolean
          p_kind?: Database["public"]["Enums"]["LocationKind"]
          p_name: string
          p_org_party_id: string
          p_slug?: string
          p_timezone?: string
        }
        Returns: {
          code: string
          created_at: string
          is_public: boolean
          kind: Database["public"]["Enums"]["LocationKind"]
          location_party_id: string
          name: string
          organization_party_id: string
          slug: string
          timezone: string
        }[]
      }
      create_organization_with_owner: {
        Args: {
          p_legal_name: string
          p_notes?: string
          p_party_slug: string
          p_trade_name?: string
          p_user_id: string
        }
        Returns: {
          created_at: string
          legal_name: string
          membership_id: string
          notes: string
          party_id: string
          party_slug: string
          trade_name: string
        }[]
      }
      create_product_with_variant: {
        Args: {
          p_attributes?: Json
          p_barcode?: string
          p_base_price?: number
          p_brand?: string
          p_category_id?: string
          p_description?: string
          p_is_active?: boolean
          p_location_overrides?: Json
          p_name: string
          p_org_party_id: string
          p_sku: string
          p_tags?: string[]
        }
        Returns: Json
      }
      create_role: {
        Args: {
          p_allow_duplicate?: boolean
          p_location_id: string
          p_name?: string
          p_permission_ids?: string[]
          p_role_id?: string
          p_user_id: string
        }
        Returns: Json
      }
      create_single_org_for_user: {
        Args: {
          p_legal_name: string
          p_notes?: string
          p_party_slug?: string
          p_trade_name?: string
          p_user_id: string
        }
        Returns: {
          created_at: string
          legal_name: string
          membership_id: string
          organization_party_id: string
          party_slug: string
          trade_name: string
        }[]
      }
      create_variant_for_product: {
        Args: {
          p_attributes?: Json
          p_barcode?: string
          p_base_price?: number
          p_include_product_slug?: boolean
          p_is_active?: boolean
          p_location_overrides?: Json
          p_product_id: string
          p_sku: string
        }
        Returns: Json
      }
      has_location_permission: {
        Args: { p_location: string; p_perm_slug: string; p_user: string }
        Returns: boolean
      }
      is_super_admin_in_org: {
        Args: { p_org: string; p_user: string }
        Returns: boolean
      }
      is_super_admin_of_user: {
        Args: { p_admin: string; p_target: string }
        Returns: boolean
      }
      update_product_base: {
        Args: {
          p_brand?: string
          p_category_id?: string
          p_description?: string
          p_is_active?: boolean
          p_name?: string
          p_org_party_id: string
          p_product_id: string
          p_tags?: string[]
        }
        Returns: Json
      }
      update_variant_for_product: {
        Args: {
          p_attributes?: Json
          p_barcode?: string
          p_base_price?: number
          p_include_product_slug?: boolean
          p_is_active?: boolean
          p_location_overrides?: Json
          p_sku?: string
          p_variant_id: string
        }
        Returns: Json
      }
      upsert_category: {
        Args: {
          p_category_id?: string
          p_description?: string
          p_is_active?: boolean
          p_name: string
          p_org_party_id: string
          p_parent_id?: string
          p_sort_order?: number
        }
        Returns: Json
      }
    }
    Enums: {
      ContactKind: "PHONE" | "EMAIL" | "ADDRESS"
      DiscountTargetKind: "ORG" | "CATEGORY" | "PRODUCT" | "VARIANT"
      DiscountType: "PERCENT" | "AMOUNT"
      LocationKind: "STORE" | "WAREHOUSE" | "OFFICE" | "KIOSK"
      PartyKind: "PERSON" | "ORGANIZATION" | "LOCATION"
      PermissionScope: "LOCATION"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      ContactKind: ["PHONE", "EMAIL", "ADDRESS"],
      DiscountTargetKind: ["ORG", "CATEGORY", "PRODUCT", "VARIANT"],
      DiscountType: ["PERCENT", "AMOUNT"],
      LocationKind: ["STORE", "WAREHOUSE", "OFFICE", "KIOSK"],
      PartyKind: ["PERSON", "ORGANIZATION", "LOCATION"],
      PermissionScope: ["LOCATION"],
    },
  },
} as const

