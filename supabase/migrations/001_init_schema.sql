CREATE TYPE "PartyKind" AS ENUM ('PERSON','ORGANIZATION','LOCATION');
CREATE TYPE "ContactKind" AS ENUM ('PHONE','EMAIL','ADDRESS');
CREATE TYPE "PermissionScope" AS ENUM ('LOCATION');
CREATE TYPE "LocationKind" AS ENUM ('STORE','WAREHOUSE','OFFICE','KIOSK');
CREATE TYPE "DiscountType" AS ENUM ('PERCENT','AMOUNT');
CREATE TYPE "DiscountTargetKind" AS ENUM ('ORG','CATEGORY','PRODUCT','VARIANT');

CREATE TABLE "party" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "kind" "PartyKind" NOT NULL,
  "slug" text NOT NULL,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  "email" text NOT NULL UNIQUE,
  "can_create_organizations" boolean NOT NULL DEFAULT true,
  "is_super_admin" boolean NOT NULL DEFAULT false,
  "party_id" uuid UNIQUE NOT NULL REFERENCES "party"("id") ON DELETE RESTRICT,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "persons" (
  "party_id" uuid PRIMARY KEY REFERENCES "party"("id") ON DELETE CASCADE,
  "first_name" text,
  "middle_name" text,
  "last_name" text,
  "gender" text,
  "birthdate" date,
  "avatar_url" text,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "organizations" (
  "party_id" uuid PRIMARY KEY REFERENCES "party"("id") ON DELETE CASCADE,
  "legal_name" text NOT NULL,
  "trade_name" text,
  "tax_id" text,
  "website" text,
  "founded_on" date,
  "notes" text,
  "default_currency" char(3) NOT NULL DEFAULT 'USD',
  "timezone" text,
  "locale" text,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "locations" (
  "party_id" uuid PRIMARY KEY REFERENCES "party"("id") ON DELETE CASCADE,
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "kind" "LocationKind" NOT NULL DEFAULT 'STORE',
  "name" text NOT NULL,
  "code" text,
  "timezone" text,
  "is_public" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT locations_org_code_unique UNIQUE ("organization_party_id","code")
);

CREATE TABLE "permissions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "slug" text UNIQUE NOT NULL,
  "resource" text NOT NULL,
  "action" text NOT NULL,
  "scope" "PermissionScope" NOT NULL DEFAULT 'LOCATION'
);

CREATE TABLE "roles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_party_id" uuid REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "is_system" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT roles_org_slug_unique UNIQUE ("organization_party_id","slug")
);

CREATE TABLE "role_permissions" (
  "role_id" uuid NOT NULL REFERENCES "roles"("id") ON DELETE CASCADE,
  "permission_id" uuid NOT NULL REFERENCES "permissions"("id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now(),
  PRIMARY KEY ("role_id","permission_id")
);

CREATE TABLE "user_organization_memberships" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "joined_at" timestamp DEFAULT now(),
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT uom_unique UNIQUE ("user_id","organization_party_id")
);

CREATE TABLE "user_location_assignments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "membership_id" uuid NOT NULL REFERENCES "user_organization_memberships"("id") ON DELETE CASCADE,
  "location_id" uuid NOT NULL REFERENCES "locations"("party_id") ON DELETE CASCADE,
	"role_id" uuid REFERENCES "roles"("id"),
  "title" text,
  "started_at" timestamp,
  "ended_at" timestamp,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT ula_unique UNIQUE ("membership_id","location_id")
);

CREATE TABLE "products" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "brand" text,
  "tags" jsonb,
  "metadata" jsonb,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT products_org_slug_unique UNIQUE ("organization_party_id","slug"),
  CONSTRAINT products_org_name_unique UNIQUE ("organization_party_id","name")
);


CREATE TABLE "product_variants" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "sku" text NOT NULL,
  "name" text NOT NULL DEFAULT 'Default',
  "attributes" jsonb,
  "barcode" text,
  "metadata" jsonb,
  "unit" text NOT NULL DEFAULT 'unit',
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
	CONSTRAINT product_variants_product_sku_unique UNIQUE ("product_id","sku")
);

CREATE TABLE "product_categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "parent_id" uuid REFERENCES "product_categories"("id") ON DELETE SET NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" int DEFAULT 0,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT product_categories_org_slug_unique UNIQUE ("organization_party_id","slug"),
  CONSTRAINT product_categories_org_name_unique UNIQUE ("organization_party_id","name")
);

CREATE TABLE "product_category_map" (
  "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "category_id" uuid NOT NULL REFERENCES "product_categories"("id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now(),
  PRIMARY KEY ("product_id","category_id")
);

CREATE TABLE "product_variant_prices" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "variant_id" uuid NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
  "currency" char(3) NOT NULL DEFAULT 'USD',
  "amount_cents" int NOT NULL,
  "tax_included" boolean NOT NULL DEFAULT false,
  "effective_at" timestamp DEFAULT now(),
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT pv_prices_unique UNIQUE ("organization_party_id","variant_id","currency")
);

CREATE TABLE "location_price_overrides" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "location_id" uuid NOT NULL REFERENCES "locations"("party_id") ON DELETE CASCADE,
  "variant_id" uuid NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
  "currency" char(3) NOT NULL DEFAULT 'USD',
  "amount_cents" int NOT NULL,
  "effective_at" timestamp DEFAULT now(),
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT lpo_unique UNIQUE ("location_id","variant_id","currency")
);

CREATE TABLE "location_variant_catalog" (
  "location_id" uuid NOT NULL REFERENCES "locations"("party_id") ON DELETE CASCADE,
  "variant_id" uuid NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  PRIMARY KEY ("location_id", "variant_id")
);

CREATE TABLE "inventory_levels" (
  "location_id" uuid NOT NULL REFERENCES "locations"("party_id") ON DELETE CASCADE,
  "variant_id" uuid NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
  "on_hand" int NOT NULL DEFAULT 0,
  "updated_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("location_id", "variant_id"),
  CONSTRAINT "inventory_levels_on_hand_nonnegative" CHECK ("on_hand" >= 0)
);

CREATE TABLE "discounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "description" text,
  "type" "DiscountType" NOT NULL,
  "value" numeric(12,3) NOT NULL,
  "currency" char(3),
  "starts_at" timestamp DEFAULT now(),
  "ends_at" timestamp,
  "is_active" boolean NOT NULL DEFAULT true,
  "stackable" boolean NOT NULL DEFAULT false,
  "max_uses" int,
  "max_uses_per_user" int,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "discount_targets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "discount_id" uuid NOT NULL REFERENCES "discounts"("id") ON DELETE CASCADE,
  "kind" "DiscountTargetKind" NOT NULL,
  "category_id" uuid REFERENCES "product_categories"("id") ON DELETE CASCADE,
  "product_id" uuid REFERENCES "products"("id") ON DELETE CASCADE,
  "variant_id" uuid REFERENCES "product_variants"("id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE "discount_locations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "discount_id" uuid NOT NULL REFERENCES "discounts"("id") ON DELETE CASCADE,
  "location_id" uuid NOT NULL REFERENCES "locations"("party_id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT discount_locations_unique UNIQUE ("discount_id","location_id")
);

CREATE TABLE "discount_codes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "discount_id" uuid NOT NULL REFERENCES "discounts"("id") ON DELETE CASCADE,
  "code" text NOT NULL,
  "is_case_sensitive" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT discount_codes_unique UNIQUE ("discount_id","code")
);

CREATE TABLE "discount_redemptions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "discount_id" uuid NOT NULL REFERENCES "discounts"("id") ON DELETE CASCADE,
  "code_id" uuid REFERENCES "discount_codes"("id") ON DELETE SET NULL,
  "organization_party_id" uuid NOT NULL REFERENCES "organizations"("party_id") ON DELETE CASCADE,
  "location_id" uuid REFERENCES "locations"("party_id") ON DELETE SET NULL,
  "user_id" uuid,
  "order_id" uuid,
  "amount_off" numeric(12,3) NOT NULL,
  "currency" char(3),
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "contact_mechanism" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "kind" "ContactKind" NOT NULL,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "party_contact" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "party_id" uuid NOT NULL REFERENCES "party"("id") ON DELETE CASCADE,
  "contact_mechanism_id" uuid NOT NULL REFERENCES "contact_mechanism"("id") ON DELETE CASCADE,
  "label" text,
  "is_primary" boolean DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT party_contact_unique UNIQUE ("party_id","contact_mechanism_id")
);

CREATE TABLE "phones" (
  "contact_mechanism_id" uuid PRIMARY KEY REFERENCES "contact_mechanism"("id") ON DELETE CASCADE,
  "country_code" text,
  "number" text NOT NULL,
  "ext" text,
  "is_verified" boolean DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "emails" (
  "contact_mechanism_id" uuid PRIMARY KEY REFERENCES "contact_mechanism"("id") ON DELETE CASCADE,
  "address" text NOT NULL UNIQUE,
  "is_verified" boolean DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

CREATE TABLE "addresses" (
  "contact_mechanism_id" uuid PRIMARY KEY REFERENCES "contact_mechanism"("id") ON DELETE CASCADE,
  "line1" text NOT NULL,
  "line2" text,
  "city" text,
  "region" text,
  "postal_code" text,
  "country_code" text,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

/* ---------- Non-unique performance indexes ---------- */
CREATE INDEX ON "users" ("party_id");

CREATE INDEX ON "locations" ("organization_party_id");

CREATE INDEX ON "roles" ("organization_party_id");

CREATE INDEX ON "role_permissions" ("role_id");
CREATE INDEX ON "role_permissions" ("permission_id");

CREATE INDEX ON "user_organization_memberships" ("user_id");
CREATE INDEX ON "user_organization_memberships" ("organization_party_id");

CREATE INDEX ON "user_location_assignments" ("membership_id");
CREATE INDEX ON "user_location_assignments" ("location_id");

CREATE INDEX ON "products" ("organization_party_id");
CREATE INDEX ON "products" ("brand");

CREATE INDEX ON "product_variants" ("barcode");

CREATE INDEX ON "product_categories" ("organization_party_id");
CREATE INDEX ON "product_categories" ("parent_id");

CREATE INDEX ON "product_category_map" ("product_id");
CREATE INDEX ON "product_category_map" ("category_id");

CREATE INDEX ON "product_variant_prices" ("organization_party_id");
CREATE INDEX ON "product_variant_prices" ("variant_id");
CREATE INDEX ON "product_variant_prices" ("variant_id","currency","effective_at");

CREATE INDEX ON "location_price_overrides" ("location_id");
CREATE INDEX ON "location_price_overrides" ("variant_id");
CREATE INDEX ON "discounts" ("organization_party_id");
CREATE INDEX ON "discounts" ("is_active","starts_at","ends_at");

CREATE INDEX ON "discount_targets" ("discount_id");
CREATE INDEX ON "discount_targets" ("kind");
CREATE INDEX ON "discount_targets" ("category_id");
CREATE INDEX ON "discount_targets" ("product_id");
CREATE INDEX ON "discount_targets" ("variant_id");

CREATE INDEX ON "discount_locations" ("discount_id");
CREATE INDEX ON "discount_locations" ("location_id");

CREATE INDEX ON "discount_codes" ("code");

CREATE INDEX ON "discount_redemptions" ("discount_id");
CREATE INDEX ON "discount_redemptions" ("code_id");
CREATE INDEX ON "discount_redemptions" ("user_id");
CREATE INDEX ON "discount_redemptions" ("created_at");

CREATE INDEX ON "party_contact" ("party_id");
CREATE INDEX ON "party_contact" ("contact_mechanism_id");
CREATE INDEX ON "party_contact" ("party_id","is_primary");

CREATE INDEX ON "location_variant_catalog" ("location_id");
CREATE INDEX ON "location_variant_catalog" ("variant_id");

CREATE INDEX ON "inventory_levels" ("location_id");
CREATE INDEX ON "inventory_levels" ("variant_id");

/* ---------- Partial unique indexes that cannot be inline ---------- */
CREATE UNIQUE INDEX ON "party" ("slug") WHERE "kind" = 'PERSON';
CREATE UNIQUE INDEX ON "party" ("slug") WHERE "kind" = 'ORGANIZATION';
CREATE UNIQUE INDEX ON "party" ("slug") WHERE "kind" = 'LOCATION';