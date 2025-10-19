#!/usr/bin/env node
/**
 * Create one organization for a user and make them OWNER (via RPC),
 * or add a user to an existing organization.
 *
 * Prereqs:
 *   1) Your DB has the function public.create_single_org_for_user(...)
 *   2) Install deps:  pnpm add -D @supabase/supabase-js dotenv
 *   3) Env in .env.local (or .env):
 *        NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
 *        SUPABASE_SERVICE_ROLE_KEY=your-local-service-role
 *
 * Usage examples:
 *   # Create organization:
 *   node scripts/create-org.mjs --user 00000000-0000-0000-0000-000000000000 --legal "Acme LLC" --trade "Acme"
 *
 *   # Add user to existing organization:
 *   node scripts/create-org.mjs --add-user 00000000-0000-0000-0000-000000000000 --org-slug "acme-company"
 *
 *   # Interactive prompts for missing values
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { stdin as input, stdout as output } from 'node:process'
import readline from 'node:readline/promises'

// Explicitly load .env.local file
config({ path: '.env.local' })

// ---------- arg parsing ----------
function parseArgs(argv) {
	const args = {}
	for (let i = 2; i < argv.length; i++) {
		const key = argv[i]
		if (!key.startsWith('--')) continue
		const name = key.slice(2)
		const next = argv[i + 1]
		const val = next && !next.startsWith('--') ? next : true
		if (val !== true) i++
		args[name] = val
	}
	return args
}

// ---------- prompts ----------
async function promptMissing(state, questions) {
	const rl = readline.createInterface({ input, output })
	try {
		for (const q of questions) {
			if (state[q.key]) continue
			const ans = await rl.question(`${q.label}${q.required ? ' * ' : ' '}${q.default ? `[${q.default}] ` : ''}`)
			state[q.key] = ans || q.default || state[q.key]
			if (q.required && !state[q.key]) {
				console.error(`Missing required: ${q.key}`)
				process.exit(1)
			}
		}
	} finally {
		await rl.close()
	}
	return state
}

// ---------- main ----------
async function main() {
	const url = process.env.NEXT_PUBLIC_SUPABASE_URL
	const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

	if (!url || !serviceRoleKey) {
		console.error('Missing env: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
		process.exit(1)
	}

	const args = parseArgs(process.argv)
	let {
		user: userId,
		'add-user': addUserId,
		'org-slug': orgSlug,
		email,
		legal: legalName,
		trade: tradeName,
		notes,
		slug,
	} = args

	// Check if we're adding a user to existing org or creating new org
	const isAddingUser = !!addUserId

	if (isAddingUser) {
		await promptMissing({ addUserId, orgSlug }, [
			{ key: 'addUserId', label: 'User id to add (auth.users.id):', required: true },
			{ key: 'orgSlug', label: 'Organization slug:', required: true },
		]).then((x) => ({ addUserId, orgSlug } = x))
	} else {
		await promptMissing({ userId, email, legalName, tradeName, notes, slug }, [
			{ key: 'userId', label: 'User id (auth.users.id):', required: true },
			{ key: 'legalName', label: 'Organization legal name:', required: true },
			{ key: 'tradeName', label: 'Trade name:', required: false },
			{ key: 'notes', label: 'Notes:', required: false },
			{ key: 'slug', label: 'Org slug (optional; auto if blank):', required: false },
		]).then((x) => ({ userId, email, legalName, tradeName, notes, slug } = x))
	}

	const supabase = createClient(url, serviceRoleKey)

	if (isAddingUser) {
		// Add user to existing organization
		console.log(`Adding user ${addUserId} to organization with slug: ${orgSlug}`)

		// First, get the organization party_id by slug
		const { data: orgData, error: orgError } = await supabase
			.from('party')
			.select('id')
			.eq('slug', orgSlug)
			.eq('kind', 'ORGANIZATION')
			.single()

		if (orgError) {
			console.error('❌ Failed to find organization:', orgError)
			process.exit(1)
		}

		// Add user to organization
		const { data: membershipData, error: membershipError } = await supabase
			.from('user_organization_memberships')
			.insert({
				user_id: addUserId,
				organization_party_id: orgData.id,
			})
			.select()
			.single()

		if (membershipError) {
			console.error('❌ Failed to add user to organization:', membershipError)
			process.exit(1)
		}

		console.log('✅ User added to organization:')
		console.table({
			user_id: membershipData.user_id,
			organization_party_id: membershipData.organization_party_id,
			membership_id: membershipData.id,
		})
	} else {
		// Create new organization
		if (!userId) {
			console.error('User ID is required')
			process.exit(1)
		}

		console.log('Creating organization for user:', userId)

		const { data, error } = await supabase.rpc('create_single_org_for_user', {
			p_user_id: userId,
			p_legal_name: legalName,
			p_trade_name: tradeName || null,
			p_notes: notes || null,
			p_party_slug: slug || null,
		})

		if (error) {
			console.error('❌ RPC failed:', error)
			process.exit(1)
		}

		const row = Array.isArray(data) ? data[0] : data
		console.log('✅ Organization created:')
		console.table({
			organization_party_id: row?.organization_party_id,
			legal_name: row?.legal_name,
			trade_name: row?.trade_name,
			party_slug: row?.party_slug,
			created_at: row?.created_at,
		})
	}
}

main().catch((err) => {
	console.error(err)
	process.exit(1)
})
