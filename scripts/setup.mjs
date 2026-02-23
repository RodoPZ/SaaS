#!/usr/bin/env node
/**
 * Setup script that:
 * 1. Restarts the Supabase database
 * 2. Seeds authentication data (creates 3 users)
 * 3. Creates an organization with test data
 * 4. Adds both regular users to the organization
 * 5. Regenerates TypeScript types
 *
 * Usage:
 *   node scripts/setup.mjs
 */

import { spawn } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const rootDir = dirname(__dirname)

// Utility to run a command and wait for it to complete
function runCommand(command, args = [], options = {}) {
	return new Promise((resolve, reject) => {
		console.log(`\n🔄 Running: ${command} ${args.join(' ')}`)

		const child = spawn(command, args, {
			stdio: 'inherit',
			cwd: rootDir,
			...options,
		})

		child.on('close', (code) => {
			if (code === 0) {
				console.log(`✅ ${command} completed successfully`)
				resolve()
			} else {
				console.error(`❌ ${command} failed with code ${code}`)
				reject(new Error(`Command failed: ${command} ${args.join(' ')}`))
			}
		})

		child.on('error', (error) => {
			console.error(`❌ Failed to start ${command}:`, error)
			reject(error)
		})
	})
}

// Utility to run a command and capture its output
function runCommandWithOutput(command, args = [], options = {}) {
	return new Promise((resolve, reject) => {
		console.log(`\n🔄 Running: ${command} ${args.join(' ')}`)

		let stdout = ''
		let stderr = ''

		const child = spawn(command, args, {
			cwd: rootDir,
			...options,
		})

		child.stdout.on('data', (data) => {
			const output = data.toString()
			stdout += output
			process.stdout.write(output)
		})

		child.stderr.on('data', (data) => {
			const output = data.toString()
			stderr += output
			process.stderr.write(output)
		})

		child.on('close', (code) => {
			if (code === 0) {
				console.log(`✅ ${command} completed successfully`)
				resolve({ stdout, stderr })
			} else {
				console.error(`❌ ${command} failed with code ${code}`)
				reject(new Error(`Command failed: ${command} ${args.join(' ')}`))
			}
		})

		child.on('error', (error) => {
			console.error(`❌ Failed to start ${command}:`, error)
			reject(error)
		})
	})
}

// Main setup function
async function setup() {
	try {
		console.log('🚀 Starting database setup...\n')

		// Step 1: Reset Supabase database
		console.log('Step 1: Resetting Supabase database...')
		await runCommand('npx', ['supabase', 'db', 'reset'])

		// Step 2: Seed authentication data and capture user IDs
		console.log('\nStep 2: Seeding authentication data...')
		const { stdout } = await runCommandWithOutput('node', ['scripts/seed-auth.mjs'])

		// Extract user IDs from the output
		const userIdsMatch = stdout.match(/user_ids:\[([^\]]+)\]/)
		if (!userIdsMatch) {
			throw new Error('Could not extract user IDs from seed output')
		}
		const userIds = userIdsMatch[1].split(',')
		const [superAdminUserId, regularUserId, secondRegularUserId] = userIds
		console.log(
			`📋 Captured user IDs: Super Admin: ${superAdminUserId}, Regular User: ${regularUserId}, Second Regular User: ${secondRegularUserId}`
		)

		// Step 3: Create organization with test data using super admin as owner
		console.log('\nStep 3: Creating test organization...')

		const createOrgArgs = [
			'scripts/create-org.mjs',
			'--user',
			superAdminUserId,
			'--legal',
			'Test Company LLC',
			'--trade',
			'Test Company',
			'--notes',
			'Auto-created test organization',
			'--slug',
			'test-company',
		]
		await runCommand('node', createOrgArgs)

		// Step 4: Add both regular users to the organization
		console.log('\nStep 4: Adding regular users to the organization...')

		const addUserArgs = ['scripts/create-org.mjs', '--add-user', regularUserId, '--org-slug', 'test-company']
		await runCommand('node', addUserArgs)
		const addSecondUserArgs = ['scripts/create-org.mjs', '--add-user', secondRegularUserId, '--org-slug', 'test-company']
		await runCommand('node', addSecondUserArgs)

		console.log('\n🎉 Setup completed successfully!')
		console.log('\nYour development environment is ready to use:')
		console.log('• Super Admin: dev@example.com / dev-password-123')
		console.log('• Regular User: user@example.com / user-password-123')
		console.log('• Regular User 2: user2@example.com / user2-password-123')
		console.log(`• Super Admin User ID: ${superAdminUserId}`)
		console.log(`• Regular User ID: ${regularUserId}`)
		console.log(`• Regular User 2 ID: ${secondRegularUserId}`)
		console.log('• Test organization: Test Company LLC (test-company)')

		// Step 5: Regenerate TypeScript types
		console.log('\nStep 5: Regenerating TypeScript database types...')
		await runCommand('sh', ['-c', 'npx supabase gen types typescript --local > lib/shared/types/database.ts'])

		runCommand('pnpm', ['dev'])
	} catch (error) {
		console.error('\n💥 Setup failed:', error.message)
		process.exit(1)
	}
}

// Run the setup
setup()
