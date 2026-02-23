'use server'

import { createClient } from '@/lib/shared/supabase/server'
import { buildAbilityFromRules } from './ability'
import { getRulesForUser } from './getRules'

export async function getAbilityFor(orgId: string, locationId?: string) {
	const rules = await getRulesForUser(orgId, locationId)
	return buildAbilityFromRules(rules)
}

export async function isSuperAdmin(): Promise<boolean> {
	const supabase = await createClient()

	const { data: authData, error: authError } = await supabase.auth.getUser()
	if (authError) throw authError
	if (!authData?.user) return false

	const { data: userRow, error: userError } = await supabase
		.from('users')
		.select('is_super_admin')
		.eq('id', authData.user.id)
		.maybeSingle()

	if (userError) throw userError

	return Boolean(userRow?.is_super_admin)
}
