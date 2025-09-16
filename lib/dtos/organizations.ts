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
