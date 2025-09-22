// lib/services/organizations.ts
import { createOrganization, getOrganizationBySlug, getOrganizationsForUser } from '@/lib/dal/organizationsRepo'
import {
	CreateOrganizationInput,
	CreateOrganizationOutputSchema,
	GetOrganizationBySlugInput,
	ListUserOrganizationsInput,
	ListUserOrganizationsOutputSchema,
	OrganizationOutSchema,
} from '@/lib/dtos/organizations'

export async function listUserOrganizationsService(input: ListUserOrganizationsInput) {
	// (If you have CASL checks, do them here; RLS should also protect the table.)
	const rows = await getOrganizationsForUser(input.userId)

	const mapped = rows.map((m) => {
		const org = m.organization!
		return {
			id: org.party_id,
			name: org.trade_name ?? org.legal_name ?? 'Unnamed Organization',
			role: m.role?.slug ?? null,
			slug: org.party?.slug ?? null,
		}
	})

	// Validate output against DTO to guarantee shape
	return ListUserOrganizationsOutputSchema.parse(mapped)
}

export async function createOrganizationService(input: CreateOrganizationInput, userId: string) {
	// (If you have CASL checks, do them here)
	const orgData = await createOrganization(input, userId)

	// Map to output format
	const mapped = {
		party_id: orgData.party_id,
		legal_name: orgData.legal_name,
		trade_name: orgData.trade_name,
		notes: orgData.notes,
		created_at: orgData.created_at,
		slug: orgData.slug,
		role_slug: orgData.role_slug,
	}

	// Validate output against DTO to guarantee shape
	return CreateOrganizationOutputSchema.parse(mapped)
}

export async function getOrganizationBySlugService(input: GetOrganizationBySlugInput) {
	// (If you have CASL checks, do them here; RLS should also protect the table.)
	const rawData = await getOrganizationBySlug(input.slug)

	if (!rawData) {
		throw new Error('Organization not found')
	}

	// Map raw data to output format that extends OrganizationOutSchema
	const mapped = {
		id: rawData.party_id,
		name: rawData.trade_name ?? rawData.legal_name ?? 'Unnamed Organization',
		role: null,
		slug: rawData.party?.slug ?? null,
	}

	// Validate output against DTO to guarantee shape
	return OrganizationOutSchema.parse(mapped)
}
