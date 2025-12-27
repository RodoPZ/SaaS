-- ============================================================
-- PRODUCT_CATEGORIES: enable & force RLS
-- ============================================================
alter table public.product_categories enable row level security;
alter table public.product_categories force row level security;

-- ============================================================
-- PRODUCT_CATEGORIES: SELECT
-- - any user who belongs to the same organization as the category
-- ============================================================
drop policy if exists "product_categories.select.same_org" on public.product_categories;
create policy "product_categories.select.same_org"
on public.product_categories
for select
using (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.user_id = auth.uid()
      and m.organization_party_id = product_categories.organization_party_id
  )
);

-- ============================================================
-- PRODUCT_CATEGORIES: INSERT
-- - only super admins in the same organization
-- ============================================================
drop policy if exists "product_categories.insert.super_admin_same_org" on public.product_categories;
create policy "product_categories.insert.super_admin_same_org"
on public.product_categories
for insert
with check (
  public.is_super_admin_in_org(auth.uid(), product_categories.organization_party_id)
);

-- ============================================================
-- PRODUCT_CATEGORIES: UPDATE
-- - only super admins in the same organization
-- ============================================================
drop policy if exists "product_categories.update.super_admin_same_org" on public.product_categories;
create policy "product_categories.update.super_admin_same_org"
on public.product_categories
for update
using (
  public.is_super_admin_in_org(auth.uid(), product_categories.organization_party_id)
)
with check (
  public.is_super_admin_in_org(auth.uid(), product_categories.organization_party_id)
);

-- ============================================================
-- PRODUCT_CATEGORIES: DELETE
-- - only super admins in the same organization
-- ============================================================
drop policy if exists "product_categories.delete.super_admin_same_org" on public.product_categories;
create policy "product_categories.delete.super_admin_same_org"
on public.product_categories
for delete
using (
  public.is_super_admin_in_org(auth.uid(), product_categories.organization_party_id)
);
