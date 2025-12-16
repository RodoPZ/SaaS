'use server'

import { buildAbilityFromRules } from '@/lib/casl/ability' // your CASL builder
import { getRulesForUser } from '@/lib/casl/getRules' // queries DB
import { createClient } from '@/lib/shared/supabase/server'

export async function getAbilityFor(locationId?: string) {
	const rules = await getRulesForUser(locationId)
	return buildAbilityFromRules(rules)
}

export async function isSuperAdmin(): Promise<boolean> {
	const supabase = await createClient()
	const { data: auth, error: authErr } = await supabase.auth.getUser()
	if (authErr) throw new Error()
	const currentUser = auth?.user
	if (!currentUser) return false

	const { data: me, error: meErr } = await supabase
		.from('users')
		.select('is_super_admin')
		.eq('id', currentUser.id)
		.single()
	if (meErr) throw new Error()

	return me?.is_super_admin || false
}
