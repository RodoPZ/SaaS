export const PERMISSION_MAP = {
	'user.read': { action: 'read' as const, subject: 'user' as const },
	'user.write': { action: 'write' as const, subject: 'user' as const },
	'location.read': { action: 'read' as const, subject: 'location' as const },
	'location.write': { action: 'write' as const, subject: 'location' as const },
}
export type PermissionSlug = keyof typeof PERMISSION_MAP
