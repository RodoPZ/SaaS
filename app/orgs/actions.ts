// app/orgs/actions.ts
'use server'

import { listOrganizationsService, showOrganizationService } from '@/lib/services/organizations'
import { createClient } from '@/lib/supabase/server'

export async function listOrganizations() {
	const supabase = await createClient()
	const { data } = await supabase.auth.getUser()
	const user = data!.user!

	// Returns data validated against ListUserOrganizationsOutput
	return listOrganizationsService(user.id)
}

export async function showOrganization(orgId: string) {
	return showOrganizationService(orgId)
}
