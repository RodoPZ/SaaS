// lib/dtos/permissions.ts
import { z } from 'zod'

// Input schemas
export const CreateRoleInputSchema = z
	.object({
		userId: z.string().uuid(),
		locationId: z.string().uuid(),
		roleId: z.string().uuid().optional(),
		name: z.string().optional(),
		permissionIds: z.array(z.string().uuid()).optional(),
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

export const DeleteUserLocationAssignmentInputSchema = z.object({
	userId: z.string().uuid(),
	locationId: z.string().uuid(),
	orgId: z.string().uuid(),
})

// Output schemas
export const PermissionOutSchema = z.object({
	id: z.string().uuid(),
	slug: z.string(),
	resource: z.string(),
	action: z.string(),
	scope: z.string(),
})

export const CreateRoleOutputSchema = z.object({
	success: z.boolean(),
	membershipId: z.string().uuid().optional(),
	locationId: z.string().uuid().optional(),
	roleId: z.string().uuid().optional(),
	roleSlug: z.string().optional(),
	customRoleCreated: z.boolean().optional(),
	error: z.string().optional(),
})

export const ListPermissionsOutputSchema = z.array(PermissionOutSchema)

// Type exports
export type CreateRoleInput = z.infer<typeof CreateRoleInputSchema>
export type CreateRoleOutput = z.infer<typeof CreateRoleOutputSchema>
export type DeleteUserLocationAssignmentInput = z.infer<typeof DeleteUserLocationAssignmentInputSchema>
export type PermissionOut = z.infer<typeof PermissionOutSchema>
export type ListPermissionsOutput = z.infer<typeof ListPermissionsOutputSchema>
