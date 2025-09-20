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

	const user = await ensureUser({
		email: 'dev@example.com',
		password: 'dev-password-123',
		metadata: { display_name: 'Dev User' },
	})

	console.log('✅ Seed complete')
	console.log(`User ID: ${user.id}`)

	// Output the user ID to stdout for the setup script to capture
	process.stdout.write(`USER_ID:${user.id}\n`)
})().catch((err) => {
	console.error('Seed failed:', err)
	process.exit(1)
})
