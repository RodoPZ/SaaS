// lib/dtos/roles.ts
import { z } from 'zod'

// Input schemas
export const ListRolesInputSchema = z.object({
	orgId: z.string().uuid(),
	userId: z.string().uuid().optional(),
	params: z
		.object({
			includeFields: z
				.object({
					permissions: z.boolean().optional().default(false),
				})
				.optional(),
		})
		.optional(),
})

export const RoleOutSchema = z.object({
	id: z.string().uuid(),
	slug: z.string(),
	name: z.string().nullable(),
	isSystem: z.boolean(),
	isGlobal: z.boolean(),
	permissionIds: z.array(z.string().uuid()).optional(),
	roleLocations: z
		.array(
			z.object({
				locationId: z.string().uuid(),
				userLocationAssignmentId: z.string().uuid(),
			})
		)
		.optional(),
})

export type ListRolesInput = z.infer<typeof ListRolesInputSchema>
export type RoleOut = z.infer<typeof RoleOutSchema>
export type ListRolesOutput = RoleOut[]
