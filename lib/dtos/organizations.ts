// lib/dtos/organizations.ts
import { z } from 'zod'

export const OrganizationOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string().nullable(), // organization slug or null
})

export type OrganizationOut = z.infer<typeof OrganizationOutSchema>
