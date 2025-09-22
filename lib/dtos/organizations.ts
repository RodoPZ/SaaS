// lib/dtos/organizations.ts
import { z } from 'zod'

export const ListUserOrganizationsInputSchema = z.object({
	userId: z.string().uuid(),
})

export type ListUserOrganizationsInput = z.infer<typeof ListUserOrganizationsInputSchema>

export const OrganizationOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	role: z.string().nullable(), // role slug or null
	slug: z.string().nullable(), // organization slug or null
})

export const ListUserOrganizationsOutputSchema = z.array(OrganizationOutSchema)
export type OrganizationOut = z.infer<typeof OrganizationOutSchema>
export type ListUserOrganizationsOutput = z.infer<typeof ListUserOrganizationsOutputSchema>

// Get Organization by Slug DTOs
export const GetOrganizationBySlugInputSchema = z.object({
	slug: z.string().min(1, {
		message: 'Organization slug is required.',
	}),
})

export type GetOrganizationBySlugInput = z.infer<typeof GetOrganizationBySlugInputSchema>

// Create Organization DTOs
export const CreateOrganizationInputSchema = z.object({
	legal_name: z.string().min(2, {
		message: 'Legal name must be at least 2 characters.',
	}),
	trade_name: z.string().optional(),
	description: z.string().optional(),
})

export type CreateOrganizationInput = z.infer<typeof CreateOrganizationInputSchema>

export const CreateOrganizationOutputSchema = z.object({
	party_id: z.string().uuid(),
	legal_name: z.string(),
	trade_name: z.string().nullable(),
	notes: z.string().nullable(),
	created_at: z.string(),
	slug: z.string(),
	role_slug: z.string(),
})

export type CreateOrganizationOutput = z.infer<typeof CreateOrganizationOutputSchema>
