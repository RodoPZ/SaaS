// lib/products/products.dal.ts
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'
import { OrganizationId } from '../organizations/organizations.dtos'
import { ProductId, ProductVariantId } from './products.dtos'

export type ProductRow = Database['public']['Tables']['products']['Row']

export async function listProductsRawRepo(orgId: OrganizationId) {
	const supabase = await createClient()

	const { data: products, error } = await supabase
		.from('products')
		.select(
			`
			id,
			organization_party_id,
			name,
			slug,
			brand,
			description,
			is_active,
			tags,
			metadata,
			created_at,
			updated_at
		`
		)
		.eq('organization_party_id', orgId)
		.order('created_at', { ascending: false })

	if (error) throw error

	return products ?? []
}

export async function listProductVariantsRawRepo(input: { orgId: OrganizationId; productId?: ProductId }) {
	const supabase = await createClient()

	let query = supabase
		.from('product_variants')
		.select(
			`
			id,
			product_id,
			sku,
			barcode,
			attributes,
			is_active,
			created_at,
			product:products!inner (
				organization_party_id
			)
		`
		)
		.eq('product.organization_party_id', input.orgId)

	if (input.productId) {
		query = query.eq('product_id', input.productId)
	}

	const { data: variants, error } = await query

	if (error) throw error

	return variants?.map(({ product: _product, ...variant }) => variant) ?? []
}

export async function getProductRawRepo(orgId: OrganizationId, productId: ProductId) {
	const supabase = await createClient()

	const { data: product, error } = await supabase
		.from('products')
		.select(
			`
			*,
			product_variants (
				id,
				product_id,
				sku,
				barcode,
				attributes,
				is_active,
				created_at
			)
		`
		)
		.eq('id', productId)
		.eq('organization_party_id', orgId)
		.maybeSingle()

	if (error) throw error

	return product ?? null
}

export async function getVariantRawRepo(
	orgId: OrganizationId,
	variantId: ProductVariantId,
	params?: { includeFields?: { product?: boolean } }
) {
	const supabase = await createClient()

	const includeProduct = Boolean(params?.includeFields?.product)
	const productSelection = includeProduct
		? `
			product:products!inner (
				id,
				organization_party_id,
				name,
				slug,
				brand,
				description,
				is_active,
				tags,
				metadata,
				created_at,
				updated_at
			)
		`
		: `
			product:products!inner (
				organization_party_id
			)
		`

	const { data: variant, error } = await supabase
		.from('product_variants')
		.select(
			`
			id,
			product_id,
			sku,
			barcode,
			attributes,
			is_active,
			created_at,
			${productSelection}
		`
		)
		.eq('id', variantId)
		.eq('product.organization_party_id', orgId)
		.maybeSingle()

	if (error) throw error

	return variant ?? null
}

export async function createProductRawRepo(input: {
	orgId: OrganizationId
	name: string
	brand?: string
	categoryId?: string
	description?: string
	isActive?: boolean
	tags?: string[]
	sku: string
	barcode?: string
	attributes?: Array<{ key: string; value: string }>
	basePrice?: number
	locationOverrides?: Record<string, { price: number; useBasePrice: boolean }>
}): Promise<ProductRow> {
	const supabase = await createClient()

	// Call the RPC function that handles all the creation in a transaction
	const { data: product, error } = await supabase.rpc('create_product_with_variant', {
		p_org_party_id: input.orgId,
		p_name: input.name,
		p_brand: input.brand,
		p_category_id: input.categoryId,
		p_description: input.description,
		p_is_active: input.isActive ?? true,
		p_tags: input.tags,
		p_sku: input.sku,
		p_barcode: input.barcode,
		p_attributes: input.attributes,
		p_base_price: input.basePrice,
		p_location_overrides: input.locationOverrides,
	})

	if (error) throw error
	if (!product) throw new Error('Product creation failed')

	return product
}

export async function createVariantRawRepo(input: {
	orgId: OrganizationId
	productId: ProductId
	sku: string
	barcode?: string
	attributes?: Array<{ key: string; value: string }>
	isActive?: boolean
	basePrice?: number
	locationOverrides?: Record<string, { price: number; useBasePrice: boolean }>
	params?: { includeFields?: { productSlug?: boolean } }
}) {
	const supabase = await createClient()
	const includeProductSlug = input.params?.includeFields?.productSlug ?? false

	const { data: product, error: productError } = await supabase
		.from('products')
		.select('id')
		.eq('id', input.productId)
		.eq('organization_party_id', input.orgId)
		.maybeSingle()

	if (productError) throw productError
	if (!product) return null

	// Call the RPC function to create variant
	const { data: variant, error } = await supabase.rpc('create_variant_for_product', {
		p_product_id: input.productId,
		p_sku: input.sku,
		p_barcode: input.barcode,
		p_attributes: input.attributes,
		p_is_active: input.isActive ?? true,
		p_base_price: input.basePrice,
		p_location_overrides: input.locationOverrides,
		p_include_product_slug: includeProductSlug,
	})

	if (error) throw error

	return variant ?? null
}

export async function updateBaseProductRawRepo(input: {
	orgId: OrganizationId
	productId: ProductId
	name?: string
	brand?: string
	categoryId?: string
	description?: string
	isActive?: boolean
	tags?: string[]
}): Promise<ProductRow | null> {
	const supabase = await createClient()

	const { data: product, error } = await supabase.rpc('update_product_base', {
		p_org_party_id: input.orgId,
		p_product_id: input.productId,
		p_name: input.name,
		p_brand: input.brand,
		p_category_id: input.categoryId,
		p_description: input.description,
		p_is_active: input.isActive,
		p_tags: input.tags,
	})

	if (error) throw error

	return product ?? null
}

export async function updateVariantRawRepo(input: {
	orgId: OrganizationId
	variantId: ProductVariantId
	sku?: string
	barcode?: string
	attributes?: Array<{ key: string; value: string }>
	isActive?: boolean
	basePrice?: number
	locationOverrides?: Record<string, { price: number; useBasePrice: boolean }>
	params?: { includeFields?: { productSlug?: boolean } }
}) {
	const supabase = await createClient()
	const includeProductSlug = input.params?.includeFields?.productSlug ?? false

	const { data: variantScope, error: variantScopeError } = await supabase
		.from('product_variants')
		.select(
			`
					id,
					product:products!product_id (
						organization_party_id
					)
				`
		)
		.eq('id', input.variantId)
		.maybeSingle()
		.overrideTypes<{ id: string; product: { organization_party_id: string } | null }>()

	if (variantScopeError) throw variantScopeError
	if (!variantScope || variantScope.product?.organization_party_id !== input.orgId) {
		return null
	}

	const { data: variant, error } = await supabase.rpc('update_variant_for_product', {
		p_variant_id: input.variantId,
		p_sku: input.sku,
		p_barcode: input.barcode,
		p_attributes: input.attributes,
		p_is_active: input.isActive,
		p_base_price: input.basePrice,
		p_location_overrides: input.locationOverrides,
		p_include_product_slug: includeProductSlug,
	})

	if (error) throw error

	return variant ?? null
}
