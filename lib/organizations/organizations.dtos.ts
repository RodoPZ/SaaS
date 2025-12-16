// lib/organizations/organizations.dtos.ts
import { z } from 'zod'

export const OrganizationOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
})

export type OrganizationOut = z.infer<typeof OrganizationOutSchema>

export const OrganizationIdSchema = z.string().uuid()
export type OrganizationId = z.infer<typeof OrganizationIdSchema>

export const OrganizationSlugSchema = z.string()
export type OrganizationSlug = z.infer<typeof OrganizationSlugSchema>
