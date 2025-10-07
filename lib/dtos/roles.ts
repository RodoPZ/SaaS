// lib/dtos/roles.ts
import { z } from 'zod'
import { LOCATION_KINDS } from './locations'

// Input schemas
export const GetRolesInputSchema = z.object({
	orgId: z.string().uuid(),
	userId: z.string().uuid().optional(),
	includeSystemRoles: z.boolean().optional().default(false),
})

// Output schemas
export const LocationOutSchema = z.object({
	party_id: z.string().uuid(),
	name: z.string(),
	kind: z.enum(LOCATION_KINDS),
	code: z.string().nullable(),
	organization_party_id: z.string().uuid().optional(),
	timezone: z.string().nullable().optional(),
	is_public: z.boolean().optional(),
	created_at: z.string().nullable().optional(),
	updated_at: z.string().nullable().optional(),
})

export const OrganizationOutSchema = z.object({
	party_id: z.string().uuid(),
	legal_name: z.string(),
	trade_name: z.string().nullable(),
	default_currency: z.string(),
	timezone: z.string().nullable(),
	locale: z.string().nullable(),
	metadata: z.any().nullable(),
	notes: z.string().nullable(),
	tax_id: z.string().nullable(),
	website: z.string().nullable(),
	founded_on: z.string().nullable(),
	created_at: z.string().nullable(),
	updated_at: z.string().nullable(),
})

export const RoleOutSchema = z.object({
	id: z.string().uuid(),
	slug: z.string(),
	name: z.string().nullable(),
	isSystem: z.boolean(),
	isGlobal: z.boolean(),
	permissions: z
		.array(
			z.object({
				id: z.string().uuid(),
				slug: z.string(),
				description: z.string().nullish(),
			})
		)
		.default([]),
	locations: z.array(LocationOutSchema).optional(), // Only included when querying by userId
	orgs: z.array(OrganizationOutSchema).optional(), // Only included when querying by userId for org-level roles
})

export const GetRolesOutputSchema = z.array(RoleOutSchema)

// Type exports
export type GetRolesInput = z.infer<typeof GetRolesInputSchema>
export type LocationOut = z.infer<typeof LocationOutSchema>
export type OrganizationOut = z.infer<typeof OrganizationOutSchema>
export type RoleOut = z.infer<typeof RoleOutSchema>
export type GetRolesOutput = z.infer<typeof GetRolesOutputSchema>
