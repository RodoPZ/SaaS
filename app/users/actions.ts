// app/users/actions.ts
'use server'

import { ListUsersInputSchema } from '@/lib/dtos/users'
import { listUsersService } from '@/lib/services/users'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getUsers(organizationId: string) {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()
	if (error || !data?.user) {
		redirect('/auth/login')
	}

	const input = ListUsersInputSchema.parse({ organizationId })

	// Returns data validated against ListUsersOutput
	return listUsersService(input)
}
