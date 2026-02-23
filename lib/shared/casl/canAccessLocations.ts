import type { AppAbility, AppAction, AppSubject } from './ability'

type CanAccessLocationsInput = {
	action: AppAction
	subject: AppSubject
	locationIds?: string[]
}

export function canAccessLocations(ability: AppAbility, { action, subject, locationIds }: CanAccessLocationsInput): boolean {
	if (ability.can('manage', 'all')) return true

	if (locationIds && locationIds.length > 0) {
		return locationIds.every((locationId) => {
			return (
				ability.can(action, { __type: subject, locationId }) || ability.can('manage', { __type: subject, locationId })
			)
		})
	}

	const candidateRules = [...ability.rulesFor(action, subject), ...ability.rulesFor('manage', subject)]
	return candidateRules.length > 0
}
