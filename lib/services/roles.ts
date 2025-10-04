// lib/services/roles.ts
import { listRoles } from '@/lib/dal/rolesRepo'
import { GetRolesInputSchema, GetRolesOutputSchema } from '@/lib/dtos/roles'

export async function listRolesService(input: { orgId: string; userId?: string; includeSystemRoles?: boolean }) {
	// Parse and validate input
	const validatedInput = GetRolesInputSchema.parse(input)

	// (If you have CASL checks, do them here; RLS should also protect the table.)
	const roles = await listRoles(validatedInput.orgId, validatedInput.userId, {
		includeSystemRoles: validatedInput.includeSystemRoles,
	})

	// Map to a clean output format
	const mapped = roles.map((role) => ({
		id: role.id,
		slug: role.slug,
		name: role.name,
		isSystem: role.is_system,
		isGlobal: role.organization_party_id === null,
		permissions: role.permissions.map((permission) => ({
			id: permission.id,
			slug: permission.slug,
		})),
		...(role.locations ? { locations: role.locations } : {}),
	}))

	// Validate output against DTO to guarantee shape
	return GetRolesOutputSchema.parse(mapped)
}
