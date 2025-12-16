// lib/permissions/permissions.dtos.ts
import { z } from 'zod'

export const UserLocationAssignmentIdSchema = z.string().uuid()
export type UserLocationAssignmentId = z.infer<typeof UserLocationAssignmentIdSchema>

// Input schemas
export const CreateRoleInputSchema = z
	.object({
		userId: z.string().uuid(),
		locationId: z.string().uuid(),
		roleId: z.string().uuid().optional(),
		name: z.string().optional(),
		permissionIds: z.array(z.string().uuid()).optional(),
		allowDuplicate: z.boolean().optional(),
	})
	.refine(
		(data) => {
			// if roleId is not provided, then name and permissionIds are required
			if (!data.roleId) {
				return data.name && data.permissionIds && data.permissionIds.length > 0
			}
			return true
		},
		{
			message: 'Name and permissionIds are required if roleId is not provided',
		}
	)

// Output schemas
export const PermissionOutSchema = z.object({
	id: z.string().uuid(),
	slug: z.string(),
	resource: z.string(),
	action: z.string(),
	scope: z.string(),
})

export const CreateRoleOutputSchema = z.object({
	membershipId: z.string().uuid(),
	locationId: z.string().uuid(),
	roleId: z.string().uuid(),
	name: z.string().nullable(),
	customRoleCreated: z.boolean(),
})

export const ListPermissionsOutputSchema = z.array(PermissionOutSchema)

// Type exports
export type CreateRoleInput = z.infer<typeof CreateRoleInputSchema>
export type CreateRoleOutput = z.infer<typeof CreateRoleOutputSchema>
export type DeleteUserLocationAssignmentInput = string
export type PermissionOut = z.infer<typeof PermissionOutSchema>
export type ListPermissionsOutput = z.infer<typeof ListPermissionsOutputSchema>
