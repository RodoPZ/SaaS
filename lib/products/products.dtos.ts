import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { z } from 'zod'

// Input DTOs

export const ProductIdSchema = z.string().uuid()
export type ProductId = z.infer<typeof ProductIdSchema>

export const ProductVariantIdSchema = z.string().uuid()
export type ProductVariantId = z.infer<typeof ProductVariantIdSchema>

export const UpdateBaseProductInputSchema = z.object({
	orgId: OrganizationIdSchema,
	productId: ProductIdSchema,
	name: z.string().min(1, 'Product name is required').optional(),
	brand: z.string().optional(),
	categoryId: z.string().uuid().optional(),
	description: z.string().optional(),
	isActive: z.boolean().optional(),
	tags: z.array(z.string()).optional(),
})

export const UpdateVariantInputSchema = z.object({
	orgId: OrganizationIdSchema,
	variantId: ProductVariantIdSchema,
	sku: z.string().min(1, 'SKU is required').optional(),
	barcode: z.string().optional(),
	attributes: z
		.array(
			z.object({
				key: z.string().min(1),
				value: z.string().min(1),
			})
		)
		.optional(),
	isActive: z.boolean().optional(),
	basePrice: z.number().min(0).optional(),
	locationOverrides: z
		.record(
			z.string(),
			z.object({
				price: z.number().min(0),
				useBasePrice: z.boolean(),
			})
		)
		.optional(),
	params: z
		.object({
			includeFields: z
				.object({
					productSlug: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const CreateProductInputSchema = z.object({
	orgId: OrganizationIdSchema,
	name: z.string().min(1, 'Product name is required'),
	brand: z.string().optional(),
	categoryId: z.string().uuid().optional(),
	description: z.string().optional(),
	isActive: z.boolean().default(true),
	tags: z.array(z.string()).optional(),
	sku: z.string().min(1, 'SKU is required'),
	barcode: z.string().optional(),
	attributes: z
		.array(
			z.object({
				key: z.string().min(1),
				value: z.string().min(1),
			})
		)
		.optional(),
	basePrice: z.number().min(0).optional(),
	locationOverrides: z
		.record(
			z.string(),
			z.object({
				price: z.number().min(0),
				useBasePrice: z.boolean(),
			})
		)
		.optional(),
})

// Output DTOs

export const CreateProductOutputSchema = z.object({
	id: z.string().uuid(),
	organization_party_id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	brand: z.string().nullable(),
	description: z.string().nullable(),
	is_active: z.boolean(),
	tags: z.array(z.string()).nullable(),
	created_at: z.string(),
	updated_at: z.string(),
})

export const ListProductsInputSchema = z.object({
	orgId: OrganizationIdSchema,
	params: z
		.object({
			includeFields: z
				.object({
					variants: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const GetProductInputSchema = z.object({
	productId: ProductIdSchema,
	orgId: OrganizationIdSchema,
	params: z
		.object({
			includeFields: z
				.object({
					variants: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const GetVariantInputSchema = z.object({
	orgId: OrganizationIdSchema,
	variantId: ProductVariantIdSchema,
	params: z
		.object({
			includeFields: z
				.object({
					product: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const ProductVariantSchema = z.object({
	id: z.string().uuid(),
	sku: z.string(),
	barcode: z.string().nullable(),
	attributes: z.array(z.object({ key: z.string(), value: z.string() })).nullable(),
	is_active: z.boolean(),
	created_at: z.string(),
	productSlug: z.string().optional(),
})

export const GetProductOutputSchema = z.object({
	id: z.string().uuid(),
	organization_party_id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	brand: z.string().nullable(),
	description: z.string().nullable(),
	is_active: z.boolean(),
	tags: z.array(z.string()).nullable(),
	metadata: z.any().nullable(),
	created_at: z.string(),
	updated_at: z.string(),
	variants: z.array(ProductVariantSchema).optional(),
})

export const GetVariantOutputSchema = ProductVariantSchema.extend({
	product: GetProductOutputSchema.optional(),
})

export const CreateVariantInputSchema = z.object({
	orgId: OrganizationIdSchema,
	productId: ProductIdSchema,
	sku: z.string().min(1, 'SKU is required'),
	barcode: z.string().optional(),
	attributes: z
		.array(
			z.object({
				key: z.string().min(1),
				value: z.string().min(1),
			})
		)
		.optional(),
	isActive: z.boolean().default(true),
	basePrice: z.number().min(0).optional(),
	locationOverrides: z
		.record(
			z.string(),
			z.object({
				price: z.number().min(0),
				useBasePrice: z.boolean(),
			})
		)
		.optional(),
	params: z
		.object({
			includeFields: z
				.object({
					productSlug: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const ListProductsOutputSchema = z.array(GetProductOutputSchema)

export type CreateProductInput = z.infer<typeof CreateProductInputSchema>
export type CreateProductOutput = z.infer<typeof CreateProductOutputSchema>
export type ListProductsInput = z.infer<typeof ListProductsInputSchema>
export type ListProductsOutput = z.infer<typeof ListProductsOutputSchema>
export type GetProductInput = z.infer<typeof GetProductInputSchema>
export type GetProductOutput = z.infer<typeof GetProductOutputSchema>
export type GetVariantInput = z.infer<typeof GetVariantInputSchema>
export type GetVariantOutput = z.infer<typeof GetVariantOutputSchema>
export type UpdateBaseProductInput = z.infer<typeof UpdateBaseProductInputSchema>
export type UpdateBaseProductOutput = z.infer<typeof GetProductOutputSchema>
export type UpdateVariantInput = z.infer<typeof UpdateVariantInputSchema>
export type UpdateVariantOutput = z.infer<typeof ProductVariantSchema>
export type CreateVariantInput = z.infer<typeof CreateVariantInputSchema>
export type CreateVariantOutput = z.infer<typeof ProductVariantSchema>
export type ProductVariant = z.infer<typeof ProductVariantSchema>

// TODO: Have a base output schema for all get, update, create, etc.
