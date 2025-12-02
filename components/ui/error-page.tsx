'use client'

import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'

interface ErrorWithName extends Error {
	name: string
	code?: number
	status?: number
}

interface ErrorPageProps {
	error: unknown
	homeHref?: string
}

const getErrorStatus = (error: ErrorWithName) => {
	// Check error status first (for compatibility with existing code)
	if (error.status) return error.status

	// Check error name (preserved during serialization)
	if (error.name === 'ForbiddenError') return 403
	if (error.name === 'NotFoundError') return 404
	if (error.name === 'ParameterMissingError') return 400
	if (error.name === 'ValidationError') return 400

	return 500
}

export function ErrorPage({ error, homeHref = '/' }: ErrorPageProps) {
	const errorWithName = error as ErrorWithName
	const status = getErrorStatus(errorWithName)
	const isForbidden = status === 403
	const isNotFound = status === 404
	const isInternalServerError = status === 500

	useEffect(() => {
		// Optional: log to Sentry or console
		// console.error(error)
	}, [error])

	if (isForbidden) {
		return (
			<main className="mx-auto max-w-xl p-6 text-center">
				<div className="flex flex-col items-center justify-center">
					<h1 className="text-2xl font-semibold">Forbidden</h1>
					<p className="mt-2 text-muted-foreground">You don&apos;t have permission to view this page.</p>
					<button className="btn mt-4 flex flex-row items-center" onClick={() => window.history.back()}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Go back
					</button>
				</div>
			</main>
		)
	}

	if (isNotFound) {
		return (
			<div className="flex flex-col items-center justify-center">
				<h1 className="text-3xl font-bold">🚫 Page not found</h1>
				<p className="mt-2 text-muted-foreground">Sorry, we couldn&apos;t find what you were looking for.</p>
				<a href={homeHref} className="mt-6 rounded bg-primary px-4 py-2 text-white hover:bg-primary/90">
					Go back home
				</a>
			</div>
		)
	}

	return (
		<main className="mx-auto max-w-xl p-6 text-center h-screen flex flex-col" style={{ marginTop: '10%' }}>
			<h1 className="text-2xl font-semibold">Something went wrong</h1>
			<p className="mt-2 text-muted-foreground">
				Error {status}: {isInternalServerError ? 'Internal server error' : errorWithName?.message || 'Unknown error'},
				please try again
			</p>
			{isInternalServerError && <p className="mt-2 text-muted-foreground">If this error persists, contact support.</p>}
			<button className="btn mt-4" onClick={() => window.location.reload()}>
				Reload
			</button>
		</main>
	)
}
