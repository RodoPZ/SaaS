// app/orgs/actions.ts
'use server'

import { GetOrganizationByIdInputSchema, ListUserOrganizationsInputSchema } from '@/lib/dtos/organizations'
import { showOrganizationService, listOrganizationsService } from '@/lib/services/organizations'
import { createClient } from '@/lib/supabase/server'

export async function listOrganizations() {
	const supabase = await createClient()
	const { data } = await supabase.auth.getUser()
	const user = data!.user!

	const input = ListUserOrganizationsInputSchema.parse({ userId: user.id })

	// Returns data validated against ListUserOrganizationsOutput
	return listOrganizationsService(input)
}

export async function showOrganization(orgId: string) {
	const input = GetOrganizationByIdInputSchema.parse({ orgId })

	// Returns data validated against OrganizationDetailSchema (extends OrganizationOutSchema)
	return showOrganizationService(input)
}
