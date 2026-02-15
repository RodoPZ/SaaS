// lib/products/products.service.ts
import {
	createProductRawRepo,
	createVariantRawRepo,
	getProductRawRepo,
	getVariantRawRepo,
	listProductsRawRepo,
	listProductVariantsRawRepo,
	updateBaseProductRawRepo,
	updateVariantRawRepo,
} from '@/lib/products/products.dal'
import {
	CreateProductInput,
	CreateProductOutputSchema,
	CreateVariantInput,
	GetProductInput,
	GetProductOutputSchema,
	GetVariantInput,
	GetVariantOutputSchema,
	ListProductsInput,
	ListProductsOutputSchema,
	ProductVariantSchema,
	UpdateBaseProductInput,
	UpdateVariantInput,
} from '@/lib/products/products.dtos'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { BadRequestError, ERROR_CODES, NotFoundError } from '@/lib/shared/errors'
import { ForbiddenError } from '@casl/ability'
import type { PostgrestError } from '@supabase/supabase-js'

export async function listProductsService(input: ListProductsInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'product')

	const includeVariants = input.params?.includeFields?.variants ?? false

	const rawProducts = await listProductsRawRepo(input.orgId)
	const rawVariants = includeVariants ? await listProductVariantsRawRepo({ orgId: input.orgId }) : []

	// Group variants by product_id
	const variantsByProductId = includeVariants
		? rawVariants.reduce(
				(acc, variant) => {
					;(acc[variant.product_id] ??= []).push(variant)
					return acc
				},
				{} as Record<string, typeof rawVariants>
			)
		: {}

	// Transform raw database structure to business objects
	const mappedProducts = rawProducts.map((product) => ({
		id: product.id,
		organization_party_id: product.organization_party_id,
		name: product.name,
		slug: product.slug,
		brand: product.brand,
		description: product.description,
		is_active: product.is_active,
		tags: product.tags,
		metadata: product.metadata,
		created_at: product.created_at,
		updated_at: product.updated_at,
		...(includeVariants ? { variants: variantsByProductId[product.id] || [] } : {}),
	}))

	// Validate output against DTO to guarantee shape
	return ListProductsOutputSchema.parse(mappedProducts)
}

export async function getVariantService(input: GetVariantInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'product')

	const rawVariant = await getVariantRawRepo(input.orgId, input.variantId, input.params)
	if (!rawVariant) throw new NotFoundError()

	const includeProduct = Boolean(input.params?.includeFields?.product)
	const mappedVariant = includeProduct
		? rawVariant
		: (() => {
				const { product: _product, ...rest } = rawVariant as typeof rawVariant & { product?: unknown }
				return rest
			})()

	return GetVariantOutputSchema.parse(mappedVariant)
}

export async function getProductService(input: GetProductInput) {
	// Check ability for the product's organization
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'product')

	const includeVariants = input.params?.includeFields?.variants ?? false

	// Get the product (variants included in raw query)
	const rawProduct = await getProductRawRepo(input.orgId, input.productId)
	if (!rawProduct) throw new NotFoundError()

	// Transform to business object
	const mappedProduct = {
		id: rawProduct.id,
		organization_party_id: rawProduct.organization_party_id,
		name: rawProduct.name,
		slug: rawProduct.slug,
		brand: rawProduct.brand,
		description: rawProduct.description,
		is_active: rawProduct.is_active,
		tags: rawProduct.tags,
		metadata: rawProduct.metadata,
		created_at: rawProduct.created_at,
		updated_at: rawProduct.updated_at,
		...(includeVariants ? { variants: rawProduct.product_variants || [] } : {}),
	}

	// Validate output against DTO
	return GetProductOutputSchema.parse(mappedProduct)
}

export async function createProductService(input: CreateProductInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('create', 'product')

	// Create the product with all related data
	const rawProduct = await createProductRawRepo({
		orgId: input.orgId,
		name: input.name,
		brand: input.brand,
		categoryId: input.categoryId,
		description: input.description,
		isActive: input.isActive,
		tags: input.tags,
		sku: input.sku,
		barcode: input.barcode,
		attributes: input.attributes,
		basePrice: input.basePrice,
		locationOverrides: input.locationOverrides,
	})

	// Transform to business object
	const mappedProduct = {
		id: rawProduct.id,
		organization_party_id: rawProduct.organization_party_id,
		name: rawProduct.name,
		slug: rawProduct.slug,
		brand: rawProduct.brand,
		description: rawProduct.description,
		is_active: rawProduct.is_active,
		tags: rawProduct.tags,
		created_at: rawProduct.created_at,
		updated_at: rawProduct.updated_at,
	}

	// Validate output against DTO
	return CreateProductOutputSchema.parse(mappedProduct)
}

export async function createVariantService(input: CreateVariantInput) {
	// Check ability for the product's organization
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'product')

	try {
		// Create the variant
		const variant = await createVariantRawRepo({
			orgId: input.orgId,
			productId: input.productId,
			sku: input.sku,
			barcode: input.barcode,
			attributes: input.attributes,
			isActive: input.isActive,
			basePrice: input.basePrice,
			locationOverrides: input.locationOverrides,
			params: input.params,
		})

		if (!variant) throw new NotFoundError()

		// Transform to business object and validate
		return ProductVariantSchema.parse(variant)
	} catch (error) {
		// Inline mapping — used in this service flow
		if (typeof error === 'object' && error !== null && 'code' in error) {
			const rpcError = error as PostgrestError

			if (rpcError.code === '23505') {
				throw new BadRequestError('SKU already exists for this product', ERROR_CODES.DUPLICATED_RESOURCE)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}
}

export async function updateBaseProductService(input: UpdateBaseProductInput) {
	// Check ability for the product's organization
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'product')

	// Update the product
	const rawProduct = await updateBaseProductRawRepo({
		orgId: input.orgId,
		productId: input.productId,
		name: input.name,
		brand: input.brand,
		categoryId: input.categoryId,
		description: input.description,
		isActive: input.isActive,
		tags: input.tags,
	})

	if (!rawProduct) throw new NotFoundError()

	// Transform to business object
	const mappedProduct = {
		id: rawProduct.id,
		organization_party_id: rawProduct.organization_party_id,
		name: rawProduct.name,
		slug: rawProduct.slug,
		brand: rawProduct.brand,
		description: rawProduct.description,
		is_active: rawProduct.is_active,
		tags: rawProduct.tags,
		metadata: rawProduct.metadata,
		created_at: rawProduct.created_at,
		updated_at: rawProduct.updated_at,
		variants: [], // For now, don't include variants in update response
	}

	// Validate output against DTO
	return GetProductOutputSchema.parse(mappedProduct)
}

export async function updateVariantService(input: UpdateVariantInput) {
	// Check ability for the product's organization
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'product')

	try {
		// Update the variant
		const rawVariant = await updateVariantRawRepo({
			orgId: input.orgId,
			variantId: input.variantId,
			sku: input.sku,
			barcode: input.barcode,
			attributes: input.attributes,
			isActive: input.isActive,
			basePrice: input.basePrice,
			locationOverrides: input.locationOverrides,
			params: input.params,
		})

		if (!rawVariant) throw new NotFoundError()

		// Transform to business object and validate
		return ProductVariantSchema.parse(rawVariant)
	} catch (error) {
		// Inline mapping — used in this service flow
		if (typeof error === 'object' && error !== null && 'code' in error) {
			const rpcError = error as PostgrestError

			if (rpcError.code === '23505') {
				throw new BadRequestError('SKU already exists for this product', ERROR_CODES.DUPLICATED_RESOURCE)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}
}
