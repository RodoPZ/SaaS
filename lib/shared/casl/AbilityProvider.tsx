'use client'

import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import { ReactNode, createContext, useContext, useMemo } from 'react'
import { AppAbility, buildAbilityFromRules } from './ability'
import { Rule } from './types'

// Create a default "empty" ability that denies everything
const defaultAbility = new AbilityBuilder(createMongoAbility).build({
	detectSubjectType: (object) => ((object as Record<string, unknown>).__type as string) ?? 'all',
})

export const AbilityContext = createContext<AppAbility>(defaultAbility)

export function useAbility(): AppAbility {
	const ability = useContext(AbilityContext)
	if (ability === defaultAbility) {
		throw new Error('useAbility must be used within an AbilityProvider')
	}
	return ability
}

export function AbilityProvider({ children, rules }: { children: ReactNode; rules: Rule[] }) {
	const ability = useMemo(() => buildAbilityFromRules(rules), [rules])
	return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
}
