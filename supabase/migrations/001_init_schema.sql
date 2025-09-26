CREATE TYPE "PartyKind" AS ENUM (
  'PERSON',
  'ORGANIZATION'
);

CREATE TYPE "ContactKind" AS ENUM (
  'PHONE',
  'EMAIL',
  'ADDRESS'
);

CREATE TYPE "PermissionScope" AS ENUM (
  'ORG',
  'LOCATION'
);

CREATE TYPE "LocationKind" AS ENUM (
  'STORE',
  'WAREHOUSE',
  'OFFICE',
  'KIOSK'
);

CREATE TYPE "DiscountType" AS ENUM (
  'PERCENT',
  'AMOUNT'
);

CREATE TYPE "DiscountTargetKind" AS ENUM (
  'ORG',
  'CATEGORY',
  'PRODUCT',
  'VARIANT'
);

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  "email" text NOT NULL,                           -- duplicated from auth.users
  "can_create_organizations" boolean NOT NULL DEFAULT true,
  "is_super_admin" boolean NOT NULL DEFAULT false,
  "party_id" uuid UNIQUE NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "party" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "kind" "PartyKind" NOT NULL,
  "slug" text NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "persons" (
  "party_id" uuid PRIMARY KEY,
  "first_name" text,
  "middle_name" text,
  "last_name" text,
  "gender" text,
  "birthdate" date,
  "avatar_url" text,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "organizations" (
  "party_id" uuid PRIMARY KEY,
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
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "locations" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "kind" "LocationKind" NOT NULL DEFAULT 'STORE',
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "address_note" text,
  "is_public" boolean NOT NULL DEFAULT true,
  "timezone" text,
  "external_ref" text,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "permissions" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "slug" text UNIQUE NOT NULL,
  "resource" text,
  "action" text,
  "description" text,
  "scope" "PermissionScope" NOT NULL DEFAULT 'ORG'
);

CREATE TABLE "organization_roles" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "slug" text NOT NULL,
  "name" text,
  "description" text,
  "is_system" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "organization_role_permissions" (
  "role_id" uuid NOT NULL,
  "permission_id" uuid NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  PRIMARY KEY ("role_id", "permission_id")
);

CREATE TABLE "user_organization_memberships" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "organization_party_id" uuid NOT NULL,
  "organization_role_id" uuid NOT NULL,
  "location_scope_all" boolean NOT NULL DEFAULT false,
  "joined_at" timestamp DEFAULT (now()),
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "user_location_assignments" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "membership_id" uuid NOT NULL,
  "location_id" uuid NOT NULL,
  "title" text,
  "started_at" timestamp,
  "ended_at" timestamp,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "products" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "brand" text,
  "tags" jsonb,
  "metadata" jsonb,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "product_variants" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "product_id" uuid NOT NULL,
  "organization_party_id" uuid NOT NULL,
  "sku" text NOT NULL,
  "name" text NOT NULL DEFAULT 'Default',
  "attributes" jsonb,
  "barcode" text,
  "metadata" jsonb,
  "unit" text NOT NULL DEFAULT 'unit',
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "product_categories" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "parent_id" uuid,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" int DEFAULT 0,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "product_category_map" (
  "product_id" uuid NOT NULL,
  "category_id" uuid NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  PRIMARY KEY ("product_id", "category_id")
);

CREATE TABLE "product_variant_prices" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "variant_id" uuid NOT NULL,
  "currency" char(3) NOT NULL DEFAULT 'USD',
  "amount_cents" int NOT NULL,
  "tax_included" boolean NOT NULL DEFAULT false,
  "effective_at" timestamp DEFAULT (now()),
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "location_price_overrides" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "location_id" uuid NOT NULL,
  "variant_id" uuid NOT NULL,
  "currency" char(3) NOT NULL DEFAULT 'USD',
  "amount_cents" int NOT NULL,
  "effective_at" timestamp DEFAULT (now()),
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "discounts" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "organization_party_id" uuid NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "type" "DiscountType" NOT NULL,
  "value" numeric(12,3) NOT NULL,
  "currency" char(3),
  "starts_at" timestamp DEFAULT (now()),
  "ends_at" timestamp,
  "is_active" boolean NOT NULL DEFAULT true,
  "stackable" boolean NOT NULL DEFAULT false,
  "max_uses" int,
  "max_uses_per_user" int,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "discount_targets" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "discount_id" uuid NOT NULL,
  "kind" "DiscountTargetKind" NOT NULL,
  "category_id" uuid,
  "product_id" uuid,
  "variant_id" uuid,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "discount_locations" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "discount_id" uuid NOT NULL,
  "location_id" uuid NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "discount_codes" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "discount_id" uuid NOT NULL,
  "code" text NOT NULL,
  "is_case_sensitive" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "discount_redemptions" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "discount_id" uuid NOT NULL,
  "code_id" uuid,
  "organization_party_id" uuid NOT NULL,
  "location_id" uuid,
  "user_id" uuid,
  "order_id" uuid,
  "amount_off" numeric(12,3) NOT NULL,
  "currency" char(3),
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "contact_mechanism" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "kind" "ContactKind" NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "party_contact" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "party_id" uuid NOT NULL,
  "contact_mechanism_id" uuid NOT NULL,
  "label" text,
  "is_primary" boolean DEFAULT false,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "phones" (
  "contact_mechanism_id" uuid PRIMARY KEY,
  "country_code" text,
  "number" text NOT NULL,
  "ext" text,
  "is_verified" boolean DEFAULT false,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "emails" (
  "contact_mechanism_id" uuid PRIMARY KEY,
  "address" text UNIQUE NOT NULL,
  "is_verified" boolean DEFAULT false,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "addresses" (
  "contact_mechanism_id" uuid PRIMARY KEY,
  "line1" text NOT NULL,
  "line2" text,
  "city" text,
  "region" text,
  "postal_code" text,
  "country_code" text,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE INDEX ON "users" ("party_id");

CREATE INDEX ON "locations" ("organization_party_id");

CREATE UNIQUE INDEX ON "locations" ("organization_party_id", "slug");

CREATE INDEX ON "locations" ("external_ref");

CREATE INDEX ON "organization_roles" ("organization_party_id");

CREATE UNIQUE INDEX ON "organization_roles" ("organization_party_id", "slug");

CREATE INDEX ON "organization_role_permissions" ("role_id");

CREATE INDEX ON "organization_role_permissions" ("permission_id");

CREATE INDEX ON "user_organization_memberships" ("user_id");

CREATE INDEX ON "user_organization_memberships" ("organization_party_id");

CREATE INDEX ON "user_organization_memberships" ("organization_role_id");

CREATE UNIQUE INDEX ON "user_organization_memberships" ("user_id", "organization_party_id");

CREATE INDEX ON "user_location_assignments" ("membership_id");

CREATE INDEX ON "user_location_assignments" ("location_id");

CREATE UNIQUE INDEX ON "user_location_assignments" ("membership_id", "location_id");

CREATE INDEX ON "products" ("organization_party_id");

CREATE UNIQUE INDEX ON "products" ("organization_party_id", "slug");

CREATE INDEX ON "products" ("brand");

CREATE UNIQUE INDEX ON "product_variants" ("product_id");

CREATE UNIQUE INDEX ON "product_variants" ("organization_party_id", "sku");

CREATE INDEX ON "product_variants" ("organization_party_id");

CREATE INDEX ON "product_variants" ("barcode");

CREATE INDEX ON "product_categories" ("organization_party_id");

CREATE UNIQUE INDEX ON "product_categories" ("organization_party_id", "slug");

CREATE INDEX ON "product_categories" ("parent_id");

CREATE INDEX ON "product_category_map" ("product_id");

CREATE INDEX ON "product_category_map" ("category_id");

CREATE INDEX ON "product_variant_prices" ("organization_party_id");

CREATE INDEX ON "product_variant_prices" ("variant_id");

CREATE UNIQUE INDEX ON "product_variant_prices" ("organization_party_id", "variant_id", "currency");

CREATE INDEX ON "product_variant_prices" ("variant_id", "currency", "effective_at");

CREATE INDEX ON "location_price_overrides" ("location_id");

CREATE INDEX ON "location_price_overrides" ("variant_id");

CREATE UNIQUE INDEX ON "location_price_overrides" ("location_id", "variant_id", "currency");

CREATE INDEX ON "discounts" ("organization_party_id");

CREATE INDEX ON "discounts" ("is_active", "starts_at", "ends_at");

CREATE INDEX ON "discount_targets" ("discount_id");

CREATE INDEX ON "discount_targets" ("kind");

CREATE INDEX ON "discount_targets" ("category_id");

CREATE INDEX ON "discount_targets" ("product_id");

CREATE INDEX ON "discount_targets" ("variant_id");

CREATE INDEX ON "discount_locations" ("discount_id");

CREATE INDEX ON "discount_locations" ("location_id");

CREATE UNIQUE INDEX ON "discount_locations" ("discount_id", "location_id");

CREATE UNIQUE INDEX ON "discount_codes" ("discount_id", "code");

CREATE INDEX ON "discount_codes" ("code");

CREATE INDEX ON "discount_redemptions" ("discount_id");

CREATE INDEX ON "discount_redemptions" ("code_id");

CREATE INDEX ON "discount_redemptions" ("user_id");

CREATE INDEX ON "discount_redemptions" ("created_at");

CREATE INDEX ON "party_contact" ("party_id");

CREATE INDEX ON "party_contact" ("contact_mechanism_id");

CREATE INDEX ON "party_contact" ("party_id", "is_primary");

CREATE UNIQUE INDEX ON "party_contact" ("party_id", "contact_mechanism_id");

ALTER TABLE "users" ADD FOREIGN KEY ("party_id") REFERENCES "party" ("id");

ALTER TABLE "persons" ADD FOREIGN KEY ("party_id") REFERENCES "party" ("id");

ALTER TABLE "organizations" ADD FOREIGN KEY ("party_id") REFERENCES "party" ("id");

ALTER TABLE "locations" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "organization_roles" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "organization_role_permissions" ADD FOREIGN KEY ("role_id") REFERENCES "organization_roles" ("id");

ALTER TABLE "organization_role_permissions" ADD FOREIGN KEY ("permission_id") REFERENCES "permissions" ("id");

ALTER TABLE "user_organization_memberships" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "user_organization_memberships" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "user_organization_memberships" ADD FOREIGN KEY ("organization_role_id") REFERENCES "organization_roles" ("id");

ALTER TABLE "user_location_assignments" ADD FOREIGN KEY ("membership_id") REFERENCES "user_organization_memberships" ("id");

ALTER TABLE "user_location_assignments" ADD FOREIGN KEY ("location_id") REFERENCES "locations" ("id");

ALTER TABLE "products" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "product_variants" ADD FOREIGN KEY ("product_id") REFERENCES "products" ("id");

ALTER TABLE "product_variants" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "product_categories" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "product_categories" ADD FOREIGN KEY ("parent_id") REFERENCES "product_categories" ("id");

ALTER TABLE "product_category_map" ADD FOREIGN KEY ("product_id") REFERENCES "products" ("id");

ALTER TABLE "product_category_map" ADD FOREIGN KEY ("category_id") REFERENCES "product_categories" ("id");

ALTER TABLE "product_variant_prices" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "product_variant_prices" ADD FOREIGN KEY ("variant_id") REFERENCES "product_variants" ("id");

ALTER TABLE "location_price_overrides" ADD FOREIGN KEY ("location_id") REFERENCES "locations" ("id");

ALTER TABLE "location_price_overrides" ADD FOREIGN KEY ("variant_id") REFERENCES "product_variants" ("id");

ALTER TABLE "discounts" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "discount_targets" ADD FOREIGN KEY ("discount_id") REFERENCES "discounts" ("id");

ALTER TABLE "discount_targets" ADD FOREIGN KEY ("category_id") REFERENCES "product_categories" ("id");

ALTER TABLE "discount_targets" ADD FOREIGN KEY ("product_id") REFERENCES "products" ("id");

ALTER TABLE "discount_targets" ADD FOREIGN KEY ("variant_id") REFERENCES "product_variants" ("id");

ALTER TABLE "discount_locations" ADD FOREIGN KEY ("discount_id") REFERENCES "discounts" ("id");

ALTER TABLE "discount_locations" ADD FOREIGN KEY ("location_id") REFERENCES "locations" ("id");

ALTER TABLE "discount_codes" ADD FOREIGN KEY ("discount_id") REFERENCES "discounts" ("id");

ALTER TABLE "discount_redemptions" ADD FOREIGN KEY ("discount_id") REFERENCES "discounts" ("id");

ALTER TABLE "discount_redemptions" ADD FOREIGN KEY ("code_id") REFERENCES "discount_codes" ("id");

ALTER TABLE "discount_redemptions" ADD FOREIGN KEY ("organization_party_id") REFERENCES "organizations" ("party_id");

ALTER TABLE "discount_redemptions" ADD FOREIGN KEY ("location_id") REFERENCES "locations" ("id");

ALTER TABLE "party_contact" ADD FOREIGN KEY ("party_id") REFERENCES "party" ("id");

ALTER TABLE "party_contact" ADD FOREIGN KEY ("contact_mechanism_id") REFERENCES "contact_mechanism" ("id");

ALTER TABLE "phones" ADD FOREIGN KEY ("contact_mechanism_id") REFERENCES "contact_mechanism" ("id");

ALTER TABLE "emails" ADD FOREIGN KEY ("contact_mechanism_id") REFERENCES "contact_mechanism" ("id");

ALTER TABLE "addresses" ADD FOREIGN KEY ("contact_mechanism_id") REFERENCES "contact_mechanism" ("id");

CREATE UNIQUE INDEX ON "party" ("slug") WHERE "kind" = 'PERSON';

CREATE UNIQUE INDEX ON "party" ("slug") WHERE "kind" = 'ORGANIZATION';

CREATE UNIQUE INDEX users_email_key ON "users" ("email");