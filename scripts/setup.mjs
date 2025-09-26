#!/usr/bin/env node
/**
 * Setup script that:
 * 1. Restarts the Supabase database
 * 2. Seeds authentication data
 * 3. Creates an organization with test data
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

		// Step 2: Seed authentication data and capture user ID
		console.log('\nStep 2: Seeding authentication data...')
		const { stdout } = await runCommandWithOutput('node', ['scripts/seed-auth.mjs'])

		// Extract user ID from the output
		const userIdMatch = stdout.match(/USER_ID:([a-f0-9-]+)/)
		if (!userIdMatch) {
			throw new Error('Could not extract user ID from seed output')
		}
		const userId = userIdMatch[1]
		console.log(`📋 Captured user ID: ${userId}`)

		// Step 3: Create organization with test data
		console.log('\nStep 3: Creating test organization...')

		const createOrgArgs = [
			'scripts/create-org.mjs',
			'--user',
			userId,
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

		console.log('\n🎉 Setup completed successfully!')
		console.log('\nYour development environment is ready to use:')
		console.log('• Default user: dev@example.com / dev-password-123')
		console.log(`• User ID: ${userId}`)
		console.log('• Test organization: Test Company LLC')

		// Step 4: Regenerate TypeScript types
		console.log('\nStep 4: Regenerating TypeScript database types...')
		await runCommand('sh', ['-c', 'npx supabase gen types typescript --local > lib/types/database.ts'])

		runCommand('pnpm', ['dev'])
	} catch (error) {
		console.error('\n💥 Setup failed:', error.message)
		process.exit(1)
	}
}

// Run the setup
setup()
