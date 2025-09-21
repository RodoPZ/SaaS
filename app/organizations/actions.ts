// app/organizations/actions.ts
'use server'

import { ListUserOrganizationsInputSchema } from '@/lib/dtos/organizations'
import { listUserOrganizationsService } from '@/lib/services/organizations'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getMyOrganizations() {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()
	if (error || !data?.user) {
		redirect('/auth/login')
	}

	const input = ListUserOrganizationsInputSchema.parse({ userId: data.user.id })

	// Returns data validated against ListUserOrganizationsOutput
	return listUserOrganizationsService(input)
}
