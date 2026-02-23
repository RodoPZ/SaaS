import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability'

export type AppAction = 'read' | 'write' | 'manage'
export type AppSubject = 'user' | 'location' | 'product' | 'category' | 'all'

export type Rule = {
	action: AppAction
	subject: AppSubject
	conditions?: Record<string, unknown>
}

export type AppAbility = MongoAbility

export function buildAbilityFromRules(rules: Rule[]): AppAbility {
	const { can, build } = new AbilityBuilder(createMongoAbility)
	for (const rule of rules) {
		can(rule.action, rule.subject, rule.conditions)
	}

	return build({
		detectSubjectType: (object) => ((object as Record<string, unknown>).__type as string) ?? 'all',
	})
}
