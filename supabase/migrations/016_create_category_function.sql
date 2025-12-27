create or replace function public.create_category(
  p_org_party_id uuid,
  p_name text,
  p_parent_id uuid default null,
  p_description text default null,
  p_is_active boolean default true,
  p_sort_order int default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g');
  v_result jsonb;
begin
  -- Create category
  insert into product_categories (
    organization_party_id,
    parent_id,
    slug,
    name,
    description,
    is_active,
    sort_order,
    created_at,
    updated_at
  )
  values (
    p_org_party_id,
    p_parent_id,
    v_slug,
    p_name,
    p_description,
    p_is_active,
    p_sort_order,
    now(),
    now()
  );

  -- Return the created category
  select jsonb_build_object(
    'id', pc.id,
    'organization_party_id', pc.organization_party_id,
    'parent_id', pc.parent_id,
    'slug', pc.slug,
    'name', pc.name,
    'description', pc.description,
    'is_active', pc.is_active,
    'sort_order', pc.sort_order,
    'created_at', pc.created_at
  )
  into v_result
  from product_categories pc
  where pc.organization_party_id = p_org_party_id
    and pc.slug = v_slug;

  return v_result;
end;
$$;
	