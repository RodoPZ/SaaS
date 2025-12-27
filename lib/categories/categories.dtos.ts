import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { z } from 'zod'

// Category ID schema
export const CategoryIdSchema = z.string().uuid()
export type CategoryId = z.infer<typeof CategoryIdSchema>

// Input DTOs

export const UpsertCategoryInputSchema = z.object({
	orgId: OrganizationIdSchema,
	name: z.string().min(1, 'Category name is required'),
	parentId: CategoryIdSchema.optional(),
	description: z.string().optional(),
	isActive: z.boolean().default(true),
	sortOrder: z.number().min(0).default(0),
	categoryId: CategoryIdSchema.optional(),
})

export type UpsertCategoryInput = z.infer<typeof UpsertCategoryInputSchema>

// Output DTOs

export const CategoryOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	parentId: z.string().uuid().nullable(),
	description: z.string().nullable(),
	isActive: z.boolean(),
	sortOrder: z.number(),
})

export const ListCategoriesByOrgIdOutputSchema = z.array(CategoryOutSchema)

export const CreateCategoryOutputSchema = CategoryOutSchema
export const GetCategoryBySlugOutputSchema = CategoryOutSchema
export const GetCategoryByIdInputSchema = z.object({
	orgId: OrganizationIdSchema,
	categoryId: CategoryIdSchema,
})

export type CategoryOut = z.infer<typeof CategoryOutSchema>
export type CreateCategoryOutput = z.infer<typeof CreateCategoryOutputSchema>
export type GetCategoryBySlugOutput = z.infer<typeof GetCategoryBySlugOutputSchema>
export type GetCategoryByIdInput = z.infer<typeof GetCategoryByIdInputSchema>
export type ListCategoriesByOrgIdOutput = z.infer<typeof ListCategoriesByOrgIdOutputSchema>
