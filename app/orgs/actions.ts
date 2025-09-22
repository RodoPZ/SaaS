// app/orgs/actions.ts
'use server'

import { GetOrganizationBySlugInputSchema, ListUserOrganizationsInputSchema } from '@/lib/dtos/organizations'
import { getOrganizationBySlugService, listUserOrganizationsService } from '@/lib/services/organizations'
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

export async function getOrganizationBySlug(slug: string) {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()
	if (error || !data?.user) {
		redirect('/auth/login')
	}

	const input = GetOrganizationBySlugInputSchema.parse({ slug })

	// Returns data validated against OrganizationDetailSchema (extends OrganizationOutSchema)
	return getOrganizationBySlugService(input)
}
