import { createClient } from '@/lib/shared/supabase/server'

export type UserLocationAssignmentRow = {
	id: string
	role_id: string | null
	location_id: string
	membership: {
		user_id: string
		organization_party_id: string
	}
}

export async function listUserLocationAssignmentsRawRepo(input: {
	orgId: string
	userId: string
}): Promise<UserLocationAssignmentRow[]> {
	const supabase = await createClient()

	const { data: assignmentRows, error: assignmentError } = await supabase
		.from('user_location_assignments')
		.select(
			`
			id,
			role_id,
			location_id,
			membership:user_organization_memberships!inner (
				user_id,
				organization_party_id
			)
		`
		)
		.eq('membership.user_id', input.userId)
		.eq('membership.organization_party_id', input.orgId)

	if (assignmentError) throw assignmentError
	return (assignmentRows as unknown as UserLocationAssignmentRow[]) ?? []
}
