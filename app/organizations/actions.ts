// app/dashboard/organizations/actions.ts
'use server'

import { CreateOrganizationInput, ListUserOrganizationsInput } from '@/lib/dtos/organizations'
import { createOrganizationService, listUserOrganizationsService } from '@/lib/services/organizations'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function getMyOrganizations() {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()
	if (error || !data?.user) {
		redirect('/login')
	}

	const input = ListUserOrganizationsInput.parse({ userId: data.user.id })

	// Returns data validated against ListUserOrganizationsOutput
	return listUserOrganizationsService(input)
}

export async function createOrganizationAction(formData: FormData) {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()
	if (error || !data?.user) {
		redirect('/login')
	}

	// Extract form data
	const input = {
		legal_name: formData.get('legal_name') as string,
		trade_name: (formData.get('trade_name') as string) || undefined,
		description: (formData.get('description') as string) || undefined,
	}

	// Validate input
	const validatedInput = CreateOrganizationInput.parse(input)

	// Create organization
	await createOrganizationService(validatedInput, data.user.id)

	// Redirect to organizations list
	redirect('/')
}
