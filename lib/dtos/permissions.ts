// lib/dtos/permissions.ts
import { z } from 'zod'

// Input schemas
export const AssignUserLocationPermissionsInputSchema = z
	.object({
		userId: z.string().uuid(),
		locationId: z.string().uuid(),
		roleId: z.string().uuid().optional(),
		createCustom: z.boolean().optional(),
		customRoleName: z.string().optional(),
		permissionIds: z.array(z.string().uuid()).optional(),
	})
	.refine(
		(data) => {
			// Either roleId is provided, or createCustom with customRoleName and permissionIds
			if (data.roleId) {
				return !data.createCustom && !data.customRoleName && !data.permissionIds
			} else if (data.createCustom) {
				return data.customRoleName && data.permissionIds && data.permissionIds.length > 0
			} else {
				return false
			}
		},
		{
			message: 'Either roleId or (createCustom with customRoleName and permissionIds) must be provided',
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
	resource: z.string().nullable(),
	action: z.string().nullable(),
	scope: z.string(),
})

export const AssignUserLocationPermissionsOutputSchema = z.object({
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
export type AssignUserLocationPermissionsInput = z.infer<typeof AssignUserLocationPermissionsInputSchema>
export type AssignUserLocationPermissionsOutput = z.infer<typeof AssignUserLocationPermissionsOutputSchema>
export type DeleteUserLocationAssignmentInput = z.infer<typeof DeleteUserLocationAssignmentInputSchema>
export type PermissionOut = z.infer<typeof PermissionOutSchema>
export type ListPermissionsOutput = z.infer<typeof ListPermissionsOutputSchema>
