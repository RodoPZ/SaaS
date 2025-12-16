// lib/users/users.dal.ts
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { NotFoundError } from '@/lib/shared/errors'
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

export async function showUserByIdRepo(userId: UserId): Promise<UserWithPartyPerson> {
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
	if (!user) throw new NotFoundError()

	return user
}

// Function to update user information
export async function updateUserRepo(userId: UserId, data: UpdateUserData): Promise<PersonRow> {
	const supabase = await createClient()

	// Get the user to find their party_id
	const { data: userData, error: userError } = await supabase
		.from('users')
		.select('party_id')
		.eq('id', userId)
		.maybeSingle()

	if (userError) throw userError
	if (!userData) throw new NotFoundError()

	// Prepare the update data
	const updateData: PersonUpdate = {
		first_name: data.firstName,
		last_name: data.lastName,
		...(data.middleName !== undefined && data.middleName !== null ? { middle_name: data.middleName } : {}),
		...(data.gender !== undefined && data.gender !== null ? { gender: data.gender } : {}),
		...(data.birthdate !== undefined && data.birthdate !== null ? { birthdate: data.birthdate } : {}),
	}

	// Update the person's information
	const { data: updatedPerson, error: personError } = await supabase
		.from('persons')
		.update(updateData)
		.eq('party_id', userData.party_id)
		.single()

	if (personError) throw personError
	if (!updatedPerson) throw new NotFoundError()

	return updatedPerson
}
