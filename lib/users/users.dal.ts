// lib/users/users.dal.ts
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'
import { UserId } from '@/lib/users/users.dtos'

type UserRow = Database['public']['Tables']['users']['Row']
type PartyRow = Database['public']['Tables']['party']['Row']
type PersonRow = Database['public']['Tables']['persons']['Row']
type PersonUpdate = Database['public']['Tables']['persons']['Update']
type MembershipRow = Database['public']['Tables']['user_organization_memberships']['Row']

export type UserWithPartyPerson = Pick<UserRow, 'id' | 'email' | 'is_super_admin'> & {
	party: Pick<PartyRow, 'slug'> & {
		persons: Pick<PersonRow, 'first_name' | 'last_name' | 'middle_name' | 'gender' | 'birthdate'>
	}
}

export type MembershipWithUser = Pick<MembershipRow, 'id'> & {
	user: UserWithPartyPerson
}

export type UpdateUserData = {
	firstName: string
	middleName?: string
	lastName: string
	gender?: string
	birthdate?: string
}

export async function listUsersByOrganizationRepo(organizationId: OrganizationId): Promise<MembershipWithUser[]> {
	const supabase = await createClient()

	// First, get the user memberships
	const { data: memberships, error: membershipsError } = await supabase
		.from('user_organization_memberships')
		.select(
			`
			id,
      user:users!user_id (
        id,
				email,
				is_super_admin,
        party:party!party_id (
          slug,
          persons:persons!party_id (
            first_name,
            middle_name,
            last_name,
            gender,
            birthdate
          )
        )
      )
    `
		)
		.eq('organization_party_id', organizationId)
		.overrideTypes<MembershipWithUser[]>()

	if (membershipsError) throw membershipsError
	if (!memberships) return []

	return memberships
}

export async function showUserByIdRepo(userId: UserId): Promise<UserWithPartyPerson | null> {
	const supabase = await createClient()

	// Get the user by ID including email and party info
	const { data: user, error: userError } = await supabase
		.from('users')
		.select(
			`
			id,
			email,
			is_super_admin,
			party:party!party_id (
				slug,
				persons:persons!party_id (
					first_name,
					last_name,
					middle_name,
					gender,
					birthdate
				)
			)
		`
		)
		.eq('id', userId)
		.maybeSingle()
		.overrideTypes<UserWithPartyPerson>()

	if (userError) throw userError

	return user ?? null
}

export async function updateUserRepo(userId: UserId, updateData: PersonUpdate): Promise<PersonRow | null> {
	const supabase = await createClient()

	const { data: userRow, error: userError } = await supabase
		.from('users')
		.select('party_id')
		.eq('id', userId)
		.maybeSingle()

	if (userError) throw userError
	if (!userRow?.party_id) return null

	// 2) Update the person's record linked to that party_id
	const { data: updatedPerson, error: personError } = await supabase
		.from('persons')
		.update(updateData)
		.eq('party_id', userRow.party_id)
		.select('*')
		.maybeSingle()

	if (personError) throw personError
	return updatedPerson ?? null
}
