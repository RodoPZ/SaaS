// app/orgs/actions.ts
'use server'

import { GetOrganizationByIdInputSchema, ListUserOrganizationsInputSchema } from '@/lib/dtos/organizations'
import { getOrganizationByIdService, listUserOrganizationsService } from '@/lib/services/organizations'
import { createClient } from '@/lib/supabase/server'

export async function getMyOrganizations() {
	const supabase = await createClient()
	const { data } = await supabase.auth.getUser()
	const user = data!.user!

	const input = ListUserOrganizationsInputSchema.parse({ userId: user.id })

	// Returns data validated against ListUserOrganizationsOutput
	return listUserOrganizationsService(input)
}

export async function getOrganizationById(orgId: string) {
	const input = GetOrganizationByIdInputSchema.parse({ orgId })

	// Returns data validated against OrganizationDetailSchema (extends OrganizationOutSchema)
	return getOrganizationByIdService(input)
}
