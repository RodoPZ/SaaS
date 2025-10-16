'use server'

import { buildAbilityFromRules } from '@/lib/casl/ability' // your CASL builder
import { getRulesForUser } from '@/lib/casl/getRules' // queries DB

export async function getAbilityFor(locationId?: string) {
	const rules = await getRulesForUser(locationId)
	return buildAbilityFromRules(rules)
}
