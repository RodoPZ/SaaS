// lib/services/roles.ts
import { listRoles } from '@/lib/dal/rolesRepo'
import { ListRolesInput } from '@/lib/dtos/roles'

export async function listRolesService(input: ListRolesInput) {
	// (If you have CASL checks, do them here; RLS should also protect the table.)
	const roles = await listRoles(input)

	// Map to a clean output format
	const mapped = roles.map((role) => ({
		id: role.id,
		slug: role.slug,
		name: role.name,
		isSystem: role.is_system,
		isGlobal: role.organization_party_id === null,
		...(input.params?.includeFields?.permissions ? { permissionIds: role.permissionIds } : {}),
		...(role.roleLocations ? { roleLocations: role.roleLocations } : {}),
	}))
	return mapped
}
