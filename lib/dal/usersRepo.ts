// lib/dal/usersRepo.ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'

type UserRow = Database['public']['Tables']['users']['Row']
type PartyRow = Database['public']['Tables']['party']['Row']
type PersonRow = Database['public']['Tables']['persons']['Row']
type PersonUpdate = Database['public']['Tables']['persons']['Update']
type MembershipRow = Database['public']['Tables']['user_organization_memberships']['Row']

export type UserWithPartyPerson = Pick<UserRow, 'id' | 'email'> & {
	party: Pick<PartyRow, 'slug'> & {
		persons: Pick<PersonRow, 'first_name' | 'last_name' | 'middle_name' | 'gender' | 'birthdate'>
	}
}

export type MembershipWithUser = Pick<MembershipRow, 'id'> & {
	user: UserWithPartyPerson
}

export async function getUsersByOrganization(organizationId: string): Promise<MembershipWithUser[] | null> {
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
	if (!memberships) return null

	return memberships
}

export async function getUserBySlug(userSlug: string): Promise<UserWithPartyPerson | null> {
	const supabase = await createClient()

	// First get the party by slug (globally unique)
	const { data: party, error: partyError } = await supabase.from('party').select('id').eq('slug', userSlug).single()

	if (partyError) throw partyError
	if (!party) return null

	// Get the user by party_id including email
	const { data: user, error: userError } = await supabase
		.from('users')
		.select(
			`
			id,
			email,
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
		.eq('party_id', party.id)
		.single()
		.overrideTypes<UserWithPartyPerson>()

	if (userError) throw userError
	if (!user) return null

	return user
}

// Function to update user information
export async function updateUser(
	userId: string,
	firstName: string,
	middleName: string,
	lastName: string,
	gender?: string,
	birthdate?: string
): Promise<PersonRow> {
	const supabase = await createClient()

	// Get the user to find their party_id
	const { data: user, error: userError } = await supabase.from('users').select('party_id').eq('id', userId).single()

	if (userError) throw userError

	// Prepare the update data
	const updateData: PersonUpdate = {
		first_name: firstName,
		last_name: lastName,
		...(middleName !== undefined && middleName !== null ? { middle_name: middleName } : {}),
		...(gender !== undefined && gender !== null ? { gender } : {}),
		...(birthdate !== undefined && birthdate !== null ? { birthdate } : {}),
	}

	// Update the person's information
	const { data: updatedPerson, error: personError } = await supabase
		.from('persons')
		.update(updateData)
		.eq('party_id', user.party_id)
		.single()

	if (personError) throw personError

	return updatedPerson
}
