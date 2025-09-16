// lib/services/organizations.ts
import { getOrganizationsForUser } from '@/lib/dal/organizationsRepo'
import { ListUserOrganizationsInput, ListUserOrganizationsOutput } from '@/lib/dtos/organizations'

export async function listUserOrganizationsService(input: ListUserOrganizationsInput) {
	// (If you have CASL checks, do them here; RLS should also protect the table.)
	const rows = await getOrganizationsForUser(input.userId)

	const mapped = rows.map((m) => {
		const org = m.organization!
		return {
			organizationId: org.party_id,
			name: org.trade_name ?? org.legal_name ?? 'Unnamed Organization',
			role: m.role?.slug ?? null,
		}
	})

	// Validate output against DTO to guarantee shape
	return ListUserOrganizationsOutput.parse(mapped)
}
