#!/usr/bin/env node
/**
 * Create one organization for a user and make them OWNER (via RPC).
 *
 * Prereqs:
 *   1) Your DB has the function public.create_single_org_for_user(...)
 *   2) Install deps:  pnpm add -D @supabase/supabase-js dotenv
 *   3) Env in .env.local (or .env):
 *        NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
 *        SUPABASE_SERVICE_ROLE_KEY=your-local-service-role
 *
 * Usage examples:
 *   node scripts/create-owner-org.mjs --email dev@example.com --legal "Acme LLC"
 *   node scripts/create-owner-org.mjs --user 00000000-0000-0000-0000-000000000000 --legal "Acme LLC" --trade "Acme"
 *   node scripts/create-owner-org.mjs   # prompts for missing values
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

// ---------- helpers ----------
async function findUserByEmail(adminClient, email) {
	// listUsers doesn’t filter by email, so scan a few pages (fine for dev)
	const PER_PAGE = 200
	for (let page = 1; page <= 5; page++) {
		const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: PER_PAGE })
		if (error) throw error
		const u = data.users.find((u) => (u.email || '').toLowerCase() === email.toLowerCase())
		if (u) return u
		if (data.users.length < PER_PAGE) break // no more pages
	}
	return null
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
	let { user: userId, email, legal: legalName, trade: tradeName, notes, slug } = args

	await promptMissing({ userId, email, legalName, tradeName, notes, slug }, [
		{ key: 'userId', label: 'User id (auth.users.id):', required: true },
		{ key: 'legalName', label: 'Organization legal name:', required: true },
		{ key: 'tradeName', label: 'Trade name:', required: false },
		{ key: 'notes', label: 'Notes:', required: false },
		{ key: 'slug', label: 'Org slug (optional; auto if blank):', required: false },
	]).then((x) => ({ userId, email, legalName, tradeName, notes, slug } = x))

	const supabase = createClient(url, serviceRoleKey)

	// Remove email resolution logic since we now require userId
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
		owner_role_id: row?.owner_role_id,
		owner_role_slug: row?.owner_role_slug,
		party_slug: row?.party_slug,
		created_at: row?.created_at,
	})
}

main().catch((err) => {
	console.error(err)
	process.exit(1)
})
