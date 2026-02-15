-- Create RPC function to create variant on existing product
create or replace function public.create_variant_for_product(
  p_product_id uuid,
  p_sku text,
  p_barcode text default null,
  p_attributes jsonb default null,
  p_is_active boolean default true,
  p_base_price numeric default null,
  p_location_overrides jsonb default null,
  p_include_product_slug boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant_id uuid;
  v_variant_data jsonb;
  v_org_party_id uuid;
  v_currency char(3);
  v_location_id text;
  v_override_data jsonb;
begin
  -- Start transaction (implicit in function)

  select p.organization_party_id,
         o.default_currency
    into v_org_party_id,
         v_currency
  from public.products p
  join public.organizations o on o.party_id = p.organization_party_id
  where p.id = p_product_id;

  if v_org_party_id is null then
    return null;
  end if;

  -- 1. Create variant
  insert into public.product_variants (
    product_id,
    sku,
    barcode,
    attributes,
    is_active,
    created_at,
    updated_at
  )
  values (
    p_product_id,
    p_sku,
    p_barcode,
    p_attributes,
    p_is_active,
    now(),
    now()
  )
  returning id into v_variant_id;

  -- 2. Create base price if provided
  if p_base_price is not null then
    insert into public.product_variant_prices (
      organization_party_id,
      variant_id,
      currency,
      amount_cents,
      tax_included,
      effective_at
    )
    values (
      v_org_party_id,
      v_variant_id,
      v_currency,
      (p_base_price * 100)::int,
      false,
      now()
    )
    on conflict (organization_party_id, variant_id, currency)
    do update set
      amount_cents = excluded.amount_cents,
      updated_at = now();
  end if;

  -- 3. Create location catalog/inventory and overrides if provided
  if p_location_overrides is not null then
    -- Iterate through location overrides
    for v_location_id, v_override_data in select * from jsonb_each(p_location_overrides)
    loop
      insert into public.location_variant_catalog (
        location_id,
        variant_id,
        is_active
      )
      values (
        v_location_id::uuid,
        v_variant_id,
        true
      )
      on conflict (location_id, variant_id)
      do update set
        updated_at = now();

      insert into public.inventory_levels (
        location_id,
        variant_id,
        on_hand,
        updated_at
      )
      values (
        v_location_id::uuid,
        v_variant_id,
        0,
        now()
      )
      on conflict (location_id, variant_id)
      do update set
        updated_at = now();

      if (v_override_data->>'useBasePrice')::boolean = false
        and v_override_data ? 'price'
        and nullif(trim(v_override_data->>'price'), '') is not null then
        insert into public.location_price_overrides (
          location_id,
          variant_id,
          currency,
          amount_cents,
          effective_at,
          updated_at
        )
        values (
          v_location_id::uuid,
          v_variant_id,
          v_currency,
          ((v_override_data->>'price')::numeric * 100)::int,
          now(),
          now()
        )
        on conflict (location_id, variant_id, currency)
        do update set
          amount_cents = excluded.amount_cents,
          updated_at = now();
      end if;
    end loop;
  end if;

  -- 4. Return the created variant data
  select
    jsonb_strip_nulls(
      jsonb_build_object(
        'id', pv.id,
        'product_id', pv.product_id,
        'sku', pv.sku,
        'barcode', pv.barcode,
        'attributes', pv.attributes,
        'is_active', pv.is_active,
        'created_at', pv.created_at,
        'productSlug', case when p_include_product_slug then p.slug end
      )
    )
    into v_variant_data
  from public.product_variants pv
  join public.products p on p.id = pv.product_id
  where pv.id = v_variant_id;

  return v_variant_data;
end;
$$;

-- Create RPC function to update variant with pricing and location overrides
create or replace function public.update_variant_for_product(
  p_variant_id uuid,
  p_sku text default null,
  p_barcode text default null,
  p_attributes jsonb default null,
  p_is_active boolean default null,
  p_base_price numeric default null,
  p_location_overrides jsonb default null,
  p_include_product_slug boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant_data jsonb;
  v_org_party_id uuid;
  v_currency char(3);
  v_location_id text;
  v_override_data jsonb;
begin
  select p.organization_party_id,
         o.default_currency
    into v_org_party_id,
         v_currency
  from public.product_variants pv
  join public.products p on p.id = pv.product_id
  join public.organizations o on o.party_id = p.organization_party_id
  where pv.id = p_variant_id;

  if v_org_party_id is null then
    return null;
  end if;

  update public.product_variants
  set sku = coalesce(p_sku, sku),
      barcode = coalesce(p_barcode, barcode),
      attributes = coalesce(p_attributes, attributes),
      is_active = coalesce(p_is_active, is_active),
      updated_at = now()
  where id = p_variant_id;

  if p_base_price is not null then
    insert into public.product_variant_prices (
      organization_party_id,
      variant_id,
      currency,
      amount_cents,
      tax_included,
      effective_at,
      updated_at
    )
    values (
      v_org_party_id,
      p_variant_id,
      v_currency,
      (p_base_price * 100)::int,
      false,
      now(),
      now()
    )
    on conflict (organization_party_id, variant_id, currency)
    do update set
      amount_cents = excluded.amount_cents,
      updated_at = now();
  end if;

  if p_location_overrides is not null then
    for v_location_id in select jsonb_object_keys(p_location_overrides)
    loop
      select p_location_overrides->v_location_id into v_override_data;

      insert into public.location_variant_catalog (
        location_id,
        variant_id,
        is_active
      )
      values (
        v_location_id::uuid,
        p_variant_id,
        true
      )
      on conflict (location_id, variant_id)
      do update set
        updated_at = now();

      insert into public.inventory_levels (
        location_id,
        variant_id,
        on_hand,
        updated_at
      )
      values (
        v_location_id::uuid,
        p_variant_id,
        0,
        now()
      )
      on conflict (location_id, variant_id)
      do update set
        updated_at = now();

      if (v_override_data->>'useBasePrice')::boolean = true then
        delete from public.location_price_overrides
        where location_id = v_location_id::uuid
          and variant_id = p_variant_id
          and currency = v_currency;
      elsif (v_override_data->>'useBasePrice')::boolean = false
        and v_override_data ? 'price'
        and nullif(trim(v_override_data->>'price'), '') is not null then
        insert into public.location_price_overrides (
          location_id,
          variant_id,
          currency,
          amount_cents,
          effective_at,
          updated_at
        )
        values (
          v_location_id::uuid,
          p_variant_id,
          v_currency,
          ((v_override_data->>'price')::numeric * 100)::int,
          now(),
          now()
        )
        on conflict (location_id, variant_id, currency)
        do update set
          amount_cents = excluded.amount_cents,
          updated_at = now();
      end if;
    end loop;
  end if;

  select
    jsonb_strip_nulls(
      jsonb_build_object(
        'id', pv.id,
        'product_id', pv.product_id,
        'sku', pv.sku,
        'barcode', pv.barcode,
        'attributes', pv.attributes,
        'is_active', pv.is_active,
        'created_at', pv.created_at,
        'productSlug', case when p_include_product_slug then p.slug end
      )
    )
    into v_variant_data
  from public.product_variants pv
  join public.products p on p.id = pv.product_id
  where pv.id = p_variant_id;

  return v_variant_data;
end;
$$;

-- Create RPC function to update base product data
create or replace function public.update_product_base(
  p_org_party_id uuid,
  p_product_id uuid,
  p_name text default null,
  p_brand text default null,
  p_category_id uuid default null,
  p_description text default null,
  p_is_active boolean default null,
  p_tags text[] default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_data jsonb;
begin
  update public.products
  set name = coalesce(p_name, name),
      brand = coalesce(p_brand, brand),
      description = coalesce(p_description, description),
      is_active = coalesce(p_is_active, is_active),
      tags = coalesce(to_jsonb(p_tags), tags),
      updated_at = now()
  where id = p_product_id
    and organization_party_id = p_org_party_id;

  if p_category_id is not null then
    delete from public.product_category_map
    where product_id = p_product_id;

    insert into public.product_category_map (
      product_id,
      category_id,
      created_at
    )
    values (
      p_product_id,
      p_category_id,
      now()
    )
    on conflict (product_id, category_id) do nothing;
  end if;

  select jsonb_build_object(
    'id', p.id,
    'organization_party_id', p.organization_party_id,
    'name', p.name,
    'slug', p.slug,
    'brand', p.brand,
    'description', p.description,
    'is_active', p.is_active,
    'tags', p.tags,
    'metadata', p.metadata,
    'created_at', p.created_at,
    'updated_at', p.updated_at
  ) into v_product_data
  from public.products p
  where p.id = p_product_id
    and p.organization_party_id = p_org_party_id;

  return v_product_data;
end;
$$;

-- Create RPC function to create product with variant in transaction
create or replace function public.create_product_with_variant(
  p_org_party_id uuid,
  p_name text,
  p_sku text,
  p_brand text default null,
  p_category_id uuid default null,
  p_description text default null,
  p_is_active boolean default true,
  p_tags text[] default null,
  p_barcode text default null,
  p_attributes jsonb default null,
  p_base_price numeric default null,
  p_location_overrides jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
  v_product_data jsonb;
begin
  -- Start transaction (implicit in function)

  -- 1. Create base product
  insert into public.products (
    organization_party_id,
    name,
    slug,
    brand,
    description,
    is_active,
    tags,
    created_at,
    updated_at
  )
  values (
    p_org_party_id,
    p_name,
    lower(regexp_replace(p_name, '[^a-zA-Z0-9]+', '-', 'g')),
    p_brand,
    p_description,
    p_is_active,
    to_jsonb(p_tags),
    now(),
    now()
  )
  returning id into v_product_id;

  -- 1.1 Create product-category relation when category is provided
  if p_category_id is not null then
    insert into public.product_category_map (
      product_id,
      category_id,
      created_at
    )
    values (
      v_product_id,
      p_category_id,
      now()
    )
    on conflict (product_id, category_id) do nothing;
  end if;

  -- 2. Create base variant via shared RPC
  perform public.create_variant_for_product(
    v_product_id,
    p_sku,
    p_barcode,
    p_attributes,
    p_is_active,
    p_base_price,
    p_location_overrides
  );

  -- Return the created product data
  select jsonb_build_object(
    'id', p.id,
    'organization_party_id', p.organization_party_id,
    'name', p.name,
    'slug', p.slug,
    'brand', p.brand,
    'description', p.description,
    'is_active', p.is_active,
    'tags', p.tags,
    'created_at', p.created_at,
    'updated_at', p.updated_at
  ) into v_product_data
  from public.products p
  where p.id = v_product_id;

  return v_product_data;

exception
  when others then
    -- Rollback will happen automatically on error
    raise exception 'Failed to create product: %', sqlerrm;
end;
$$;
