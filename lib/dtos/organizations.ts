// lib/dtos/organizations.ts
import { z } from 'zod'

export const ListUserOrganizationsInput = z.object({
	userId: z.string().uuid(),
})

export type ListUserOrganizationsInput = z.infer<typeof ListUserOrganizationsInput>

export const OrganizationOut = z.object({
	organizationId: z.string().uuid(),
	name: z.string(),
	role: z.string().nullable(), // role slug or null
})

export const ListUserOrganizationsOutput = z.array(OrganizationOut)
export type OrganizationOut = z.infer<typeof OrganizationOut>

// Create Organization DTOs
export const CreateOrganizationInput = z.object({
	legal_name: z.string().min(2, {
		message: 'Legal name must be at least 2 characters.',
	}),
	trade_name: z.string().optional(),
	description: z.string().optional(),
})

export type CreateOrganizationInput = z.infer<typeof CreateOrganizationInput>

export const CreateOrganizationOutput = z.object({
	party_id: z.string().uuid(),
	legal_name: z.string(),
	trade_name: z.string().nullable(),
	notes: z.string().nullable(),
	created_at: z.string(),
	slug: z.string(),
	role_slug: z.string(),
})

export type CreateOrganizationOutput = z.infer<typeof CreateOrganizationOutput>
