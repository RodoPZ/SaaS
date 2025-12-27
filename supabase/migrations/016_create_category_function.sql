create or replace function public.upsert_category(
  p_org_party_id uuid,
  p_name text,
  p_parent_id uuid default null,
  p_description text default null,
  p_is_active boolean default true,
  p_sort_order int default 0,
  p_category_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
  v_is_update boolean := p_category_id is not null;
  v_current_data record;
  v_parent_is_active boolean;

  -- Name/slug helpers
  v_trim_name text := trim(coalesce(p_name, ''));
  v_slug text;

  -- Depth/cycle helpers
  v_parent_depth int;
  v_has_circular_ref boolean;
begin
  -- Basic validation
  if v_trim_name = '' then
    raise exception using errcode = 'CF006', message = 'CATEGORY_NAME_REQUIRED';
  end if;

  -- Generate normalized slug
  v_slug := regexp_replace(lower(v_trim_name), '[^a-z0-9]+', '-', 'g');
  v_slug := trim(both '-' from v_slug);
  if v_slug = '' then
    raise exception using errcode = 'CF007', message = 'CATEGORY_SLUG_INVALID';
  end if;

  -- For updates, validate category exists (and capture current values)
  if v_is_update then
    select * into v_current_data
    from public.product_categories
    where id = p_category_id
      and organization_party_id = p_org_party_id;

    if v_current_data.id is null then
      raise exception using errcode = 'NF001', message = 'CATEGORY_NOT_FOUND';
    end if;
  end if;

  -- ============================================================
  -- Uniqueness checks (NAME + SLUG), per org
  -- Use case-insensitive name uniqueness (recommended UX)
  -- ============================================================

  -- NAME unique
  if not v_is_update then
    if exists (
      select 1
      from public.product_categories
      where organization_party_id = p_org_party_id
        and lower(name) = lower(v_trim_name)
    ) then
      raise exception using errcode = 'CF009', message = 'CATEGORY_NAME_EXISTS';
    end if;
  else
    if lower(v_trim_name) != lower(v_current_data.name) then
      if exists (
        select 1
        from public.product_categories
        where organization_party_id = p_org_party_id
          and lower(name) = lower(v_trim_name)
          and id != p_category_id
      ) then
        raise exception using errcode = 'CF009', message = 'CATEGORY_NAME_EXISTS';
      end if;
    end if;
  end if;

  -- SLUG unique (matches DB unique constraint products_categories_org_slug_unique)
  if not v_is_update then
    if exists (
      select 1
      from public.product_categories
      where organization_party_id = p_org_party_id
        and slug = v_slug
    ) then
      raise exception using errcode = 'CF003', message = 'CATEGORY_SLUG_EXISTS';
    end if;
  else
    if v_slug != v_current_data.slug then
      if exists (
        select 1
        from public.product_categories
        where organization_party_id = p_org_party_id
          and slug = v_slug
          and id != p_category_id
      ) then
        raise exception using errcode = 'CF003', message = 'CATEGORY_SLUG_EXISTS';
      end if;
    end if;
  end if;

  -- ============================================================
  -- Parent constraints
  -- ============================================================
  if p_parent_id is not null then
    -- parent must exist, same org
    select pc.is_active
      into v_parent_is_active
    from public.product_categories pc
    where pc.id = p_parent_id
      and pc.organization_party_id = p_org_party_id;

    if v_parent_is_active is null then
      raise exception using errcode = 'CF001', message = 'CATEGORY_PARENT_NOT_FOUND';
    end if;

    -- Prevent self-reference (only for updates)
    if v_is_update and p_parent_id = p_category_id then
      raise exception using errcode = 'CF005', message = 'CATEGORY_SELF_REFERENCE';
    end if;

    -- Prevent circular references (only for updates)
    if v_is_update then
      with recursive descendants as (
        select id
        from public.product_categories
        where parent_id = p_category_id
          and organization_party_id = p_org_party_id

        union all

        select pc.id
        from public.product_categories pc
        join descendants d on pc.parent_id = d.id
        where pc.organization_party_id = p_org_party_id
      )
      select exists (
        select 1
        from descendants
        where id = p_parent_id
      )
      into v_has_circular_ref;

      if v_has_circular_ref then
        raise exception using errcode = 'CF004', message = 'CATEGORY_CIRCULAR_REFERENCE';
      end if;
    end if;

    -- Max depth = 3 levels total.
    -- If parent is already depth 3 from root, child would become depth 4 -> block.
    with recursive ancestors as (
      select id, parent_id, 1 as depth
      from public.product_categories
      where id = p_parent_id
        and organization_party_id = p_org_party_id

      union all

      select pc.id, pc.parent_id, a.depth + 1
      from public.product_categories pc
      join ancestors a on pc.id = a.parent_id
      where pc.organization_party_id = p_org_party_id
    )
    select max(depth) into v_parent_depth
    from ancestors;

    if coalesce(v_parent_depth, 1) >= 3 then
      raise exception using errcode = 'CF002', message = 'CATEGORY_DEPTH_EXCEEDED';
    end if;
  end if;

  -- ============================================================
  -- Create or update
  -- ============================================================
  if not v_is_update then
    begin
      insert into public.product_categories (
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
        v_trim_name,
        p_description,
        p_is_active,
        p_sort_order,
        now(),
        now()
      )
      returning jsonb_build_object(
        'id', id,
        'organization_party_id', organization_party_id,
        'parent_id', parent_id,
        'slug', slug,
        'name', name,
        'description', description,
        'is_active', is_active,
        'sort_order', sort_order,
        'created_at', created_at,
        'updated_at', updated_at
      ) into v_result;

    exception
      when unique_violation then
        -- Safety net for concurrent inserts:
        -- could be slug unique or (if you add a DB unique index for name) name unique.
        -- Return a stable app-level code.
        raise exception using errcode = 'CF010', message = 'CATEGORY_UNIQUE_VIOLATION';
    end;
  else
    begin
      update public.product_categories set
        name = v_trim_name,
        slug = v_slug,
        parent_id = p_parent_id,
        description = p_description,
        is_active = p_is_active,
        sort_order = p_sort_order,
        updated_at = now()
      where id = p_category_id
        and organization_party_id = p_org_party_id
      returning jsonb_build_object(
        'id', id,
        'organization_party_id', organization_party_id,
        'parent_id', parent_id,
        'slug', slug,
        'name', name,
        'description', description,
        'is_active', is_active,
        'sort_order', sort_order,
        'created_at', created_at,
        'updated_at', updated_at
      ) into v_result;

    exception
      when unique_violation then
        raise exception using errcode = 'CF010', message = 'CATEGORY_UNIQUE_VIOLATION';
    end;
  end if;

  return v_result;
end;
$$;