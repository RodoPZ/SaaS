import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { z } from 'zod'

// Category ID schema
export const CategoryIdSchema = z.string().uuid()
export type CategoryId = z.infer<typeof CategoryIdSchema>

// Input DTOs

export const CreateCategoryInputSchema = z.object({
	orgId: OrganizationIdSchema,
	name: z.string().min(1, 'Category name is required'),
	parentId: CategoryIdSchema.optional(),
	description: z.string().optional(),
	isActive: z.boolean().default(true),
	sortOrder: z.number().min(0).default(0),
})

export type CreateCategoryInput = z.infer<typeof CreateCategoryInputSchema>

// Output DTOs

export const CreateCategoryOutputSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	parentId: z.string().uuid().nullable(),
	description: z.string().nullable(),
	isActive: z.boolean(),
	sortOrder: z.number(),
})

export type CreateCategoryOutput = z.infer<typeof CreateCategoryOutputSchema>
