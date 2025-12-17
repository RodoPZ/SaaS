// lib/roles/roles.service.ts
import { listPermissionsByRoleIdsRawRepo } from '@/lib/permissions/permissions.dal'
import { CreateRoleOutputSchema, type CreateRoleInput, type CreateRoleOutput } from '@/lib/permissions/permissions.dtos'
import { listAssignableRolesRawRepo, upsertUserLocationRoleRepo } from '@/lib/roles/roles.dal'
import { RoleOutSchema, type ListRolesInput, type ListRolesOutput } from '@/lib/roles/roles.dtos'
import { BadRequestError, ERROR_CODES, ForbiddenError, NotFoundError } from '@/lib/shared/errors'
import { listUserLocationAssignmentsRawRepo } from '@/lib/userAssignments/userAssignments.dal'
import type { PostgrestError } from '@supabase/supabase-js'
/**
 * Service: business shape for the UI (permissionIds + roleLocations),
 * output validated with DTO.
 */
export async function listRolesService(input: ListRolesInput): Promise<ListRolesOutput> {
	// If userId is present, first fetch assignments to know which roles to load + where they apply.
	let roleIdsFilter: string[] | undefined
	const roleLocationsByRoleId = new Map<string, Array<{ locationId: string; userLocationAssignmentId: string }>>()

	if (input.userId) {
		const assignmentRows = await listUserLocationAssignmentsRawRepo({
			orgId: input.orgId,
			userId: input.userId,
		})

		const uniqueRoleIds = Array.from(
			new Set(
				assignmentRows
					.map((assignmentRow) => assignmentRow.role_id)
					.filter((roleId): roleId is string => Boolean(roleId))
			)
		)

		roleIdsFilter = uniqueRoleIds

		for (const assignmentRow of assignmentRows) {
			if (!assignmentRow.role_id) continue
			const existingLocations = roleLocationsByRoleId.get(assignmentRow.role_id) ?? []
			existingLocations.push({
				locationId: assignmentRow.location_id,
				userLocationAssignmentId: assignmentRow.id,
			})
			roleLocationsByRoleId.set(assignmentRow.role_id, existingLocations)
		}

		// If the user has no assigned roles in this org, return empty list.
		if (roleIdsFilter.length === 0) return []
	}

	// Load roles (system + org roles), optionally restricted to the user’s assigned role ids.
	const roleRows = await listAssignableRolesRawRepo({
		orgId: input.orgId,
		roleIds: roleIdsFilter,
	})

	const roleIds = roleRows.map((roleRow) => roleRow.id).filter((roleId): roleId is string => Boolean(roleId))

	// Optional: permissions
	const permissionIdsByRoleId = new Map<string, string[]>()

	const includePermissions = Boolean(input.params?.includeFields?.permissions)
	if (includePermissions && roleIds.length > 0) {
		const rolePermissionRows = await listPermissionsByRoleIdsRawRepo({ roleIds })

		for (const roleId of roleIds) {
			permissionIdsByRoleId.set(roleId, [])
		}

		for (const rolePermissionRow of rolePermissionRows) {
			const currentPermissionIds = permissionIdsByRoleId.get(rolePermissionRow.role_id) ?? []
			currentPermissionIds.push(rolePermissionRow.permission_id)
			permissionIdsByRoleId.set(rolePermissionRow.role_id, currentPermissionIds)
		}
	}

	// Map to DTO shape
	const mapped = roleRows.map((roleRow) => {
		const roleId = roleRow.id ?? ''
		const roleSlug = roleRow.slug ?? ''
		const roleName = roleRow.name // you said name should not be null; enforce here

		if (!roleId || !roleSlug || !roleName) throw new Error()
		const isSystem = Boolean(roleRow.is_system)
		const isGlobal = roleRow.organization_party_id == null

		const roleLocations = input.userId ? roleLocationsByRoleId.get(roleId) : undefined
		const permissionIds = includePermissions ? (permissionIdsByRoleId.get(roleId) ?? []) : undefined

		return RoleOutSchema.parse({
			id: roleId,
			slug: roleSlug,
			name: roleName,
			isSystem,
			isGlobal,
			...(includePermissions ? { permissionIds } : {}),
			...(roleLocations ? { roleLocations } : {}),
		})
	})

	return mapped
}

export async function upsertUserLocationRoleService(input: CreateRoleInput): Promise<CreateRoleOutput> {
	let rawResult

	try {
		rawResult = await upsertUserLocationRoleRepo({
			userId: input.userId,
			locationId: input.locationId,
			roleId: input.roleId,
			name: input.name,
			permissionIds: input.permissionIds,
			allowDuplicate: input.allowDuplicate,
		})
	} catch (error) {
		// Inline mapping — used once, stays here
		if (typeof error === 'object' && error !== null && 'code' in error) {
			const rpcError = error as PostgrestError

			if (rpcError.code === 'NF001') {
				throw new NotFoundError()
			}

			if (rpcError.code === 'FB001') {
				throw new ForbiddenError()
			}

			if (rpcError.code === 'CE001') {
				throw new BadRequestError(rpcError.message, ERROR_CODES.DUPLICATED_PERMISSIONS)
			}

			if (rpcError.code === '23505') {
				throw new BadRequestError('Role with same name already exists', ERROR_CODES.DUPLICATED_RESOURCE)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}

	const mapped = {
		membershipId: rawResult.membership_id,
		locationId: rawResult.location_id,
		roleId: rawResult.role_id,
		name: rawResult.name,
		customRoleCreated: rawResult.custom_role_created,
	}

	return CreateRoleOutputSchema.parse(mapped)
}
