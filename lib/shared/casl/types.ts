import { AppAction, AppSubject } from './ability'

export type Rule = {
	action: AppAction
	subject: AppSubject
	conditions?: Record<string, unknown>
}
