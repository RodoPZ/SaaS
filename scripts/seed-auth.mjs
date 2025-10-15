import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Explicitly load .env.local file
config({ path: '.env.local' })

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceRoleKey) {
	console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
	process.exit(1)
}

const supabase = createClient(url, serviceRoleKey)

async function waitForAuthReady(retries = 20, delayMs = 500) {
	for (let i = 0; i < retries; i++) {
		try {
			const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 })
			if (!error) return
		} catch (_) {}
		await new Promise((r) => setTimeout(r, delayMs))
	}
	throw new Error('Supabase Auth not ready')
}

async function updatePersonRecord(userId) {
	// Get the party_id from the users table
	const { data: userData, error: userError } = await supabase.from('users').select('party_id').eq('id', userId).single()

	if (userError) {
		console.error('Error fetching user party_id:', userError)
		throw userError
	}

	if (!userData?.party_id) {
		console.error('No party_id found for user:', userId)
		return
	}

	// Set user as super admin
	const { error: superAdminError } = await supabase.from('users').update({ is_super_admin: true }).eq('id', userId)

	if (superAdminError) {
		console.error('Error setting user as super admin:', superAdminError)
		throw superAdminError
	}

	console.log('✅ Set user as super admin')

	// Update the persons record with fake data
	const { error: updateError } = await supabase
		.from('persons')
		.update({
			first_name: 'John',
			last_name: 'Doe',
			gender: 'MALE',
			birthdate: '1990-01-15',
			avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john-doe',
		})
		.eq('party_id', userData.party_id)

	if (updateError) {
		console.error('Error updating persons record:', updateError)
		throw updateError
	}

	console.log('✅ Updated super admin persons record with fake data')
	console.log('   First Name: John')
	console.log('   Last Name: Doe')
	console.log('   Gender: MALE')
	console.log('   Birthdate: 1990-01-15')
	console.log('   Avatar URL: https://api.dicebear.com/7.x/avataaars/svg?seed=john-doe')
}

async function updatePersonRecordRegularUser(userId) {
	// Get the party_id from the users table
	const { data: userData, error: userError } = await supabase.from('users').select('party_id').eq('id', userId).single()

	if (userError) {
		console.error('Error fetching user party_id:', userError)
		throw userError
	}

	if (!userData?.party_id) {
		console.error('No party_id found for user:', userId)
		return
	}

	// Note: Regular user is NOT set as super admin

	// Update the persons record with different fake data
	const { error: updateError } = await supabase
		.from('persons')
		.update({
			first_name: 'Jane',
			last_name: 'Smith',
			gender: 'FEMALE',
			birthdate: '1992-03-20',
			avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane-smith',
		})
		.eq('party_id', userData.party_id)

	if (updateError) {
		console.error('Error updating persons record:', updateError)
		throw updateError
	}

	console.log('✅ Updated regular user persons record with fake data')
	console.log('   First Name: Jane')
	console.log('   Last Name: Smith')
	console.log('   Gender: FEMALE')
	console.log('   Birthdate: 1992-03-20')
	console.log('   Avatar URL: https://api.dicebear.com/7.x/avataaars/svg?seed=jane-smith')
}

async function createOrganizationForUser(userId, orgName, orgSlug) {
	const { data: _data, error } = await supabase.rpc('create_organization_with_owner', {
		p_legal_name: orgName,
		p_party_slug: orgSlug,
		p_user_id: userId,
		p_trade_name: orgName,
	})

	if (error) {
		console.error('Error creating organization:', error)
		throw error
	}

	console.log('✅ Created organization for user')
	console.log(`   Organization: ${orgName}`)
	console.log(`   Slug: ${orgSlug}`)
	console.log(`   Owner: ${userId}`)
}

async function addUserToOrganization(userId, adminUserId) {
	// Get the super admin's organization
	const { data: adminUserData, error: adminError } = await supabase
		.from('user_organization_memberships')
		.select('organization_party_id')
		.eq('user_id', adminUserId)
		.single()

	if (adminError) {
		console.error('Error fetching admin organization:', adminError)
		throw adminError
	}

	if (!adminUserData?.organization_party_id) {
		console.error('No organization found for admin user:', adminUserId)
		return
	}

	// Add the regular user to the admin's organization
	const { error: membershipError } = await supabase.from('user_organization_memberships').insert({
		user_id: userId,
		organization_party_id: adminUserData.organization_party_id,
		location_scope_all: false, // Regular user doesn't have access to all locations by default
	})

	if (membershipError) {
		console.error('Error adding user to organization:', membershipError)
		throw membershipError
	}

	console.log('✅ Added regular user to super admin organization')
	console.log(`   Organization: ${adminUserData.organization_party_id}`)
	console.log(`   User: ${userId}`)
}

async function ensureUser({ email, password, metadata }) {
	// Check if user exists
	const { data: list, error: listErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
	if (listErr) throw listErr
	const existing = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
	if (existing) {
		console.log(`User exists: ${email} (${existing.id})`)
		return existing
	}

	// Create user
	console.log(`Attempting to create user: ${email}`)
	const { data, error } = await supabase.auth.admin.createUser({
		email,
		password,
		email_confirm: true, // confirmed for dev convenience
		user_metadata: metadata ?? {},
	})
	if (error) {
		console.error('Detailed error:', error)
		throw error
	}
	console.log(`Created user: ${email} (${data.user.id})`)
	return data.user
}

;(async () => {
	await waitForAuthReady()

	// Create super admin user
	const superAdminUser = await ensureUser({
		email: 'dev@example.com',
		password: 'dev-password-123',
		metadata: { display_name: 'Dev User' },
	})

	// Create an organization for the super admin
	await createOrganizationForUser(superAdminUser.id, 'Dev Organization', 'dev-org')

	// Update the super admin persons record with fake data and set as super admin
	await updatePersonRecord(superAdminUser.id)

	// Create regular user
	const regularUser = await ensureUser({
		email: 'user@example.com',
		password: 'user-password-123',
		metadata: { display_name: 'Regular User' },
	})

	// Update the regular user persons record with different fake data (but don't set as super admin)
	await updatePersonRecordRegularUser(regularUser.id)

	// Add the regular user to the super admin's organization
	await addUserToOrganization(regularUser.id, superAdminUser.id)

	console.log('✅ Seed complete')
	console.log(`Super Admin User ID: ${superAdminUser.id}`)
	console.log(`Regular User ID: ${regularUser.id}`)

	// Output the super admin user ID to stdout for the setup script to capture
	process.stdout.write(`USER_ID:${superAdminUser.id}\n`)
})().catch((err) => {
	console.error('Seed failed:', err)
	process.exit(1)
})
