'use server'

import { buildAbilityFromRules } from '@/lib/casl/ability' // your CASL builder
import { getRulesForUser } from '@/lib/casl/getRules' // queries DB

export async function getAbilityFor({ orgId, locationId }: { orgId?: string; locationId?: string }) {
	const rules = await getRulesForUser({ orgId, locationId })
	return buildAbilityFromRules(rules)
}
