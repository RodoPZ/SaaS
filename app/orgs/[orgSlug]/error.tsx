'use client'

import { ForbiddenError, NotFoundError, ParameterMissingError, ValidationError } from '@/lib/errors'
import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'

const getErrorStatus = (error: Error) => {
	if (error instanceof ForbiddenError) return 403
	if (error instanceof NotFoundError) return 404
	if (error instanceof ParameterMissingError) return 400
	if (error instanceof ValidationError) return 400
	return 500
}

export default function GlobalError({ error }: { error: Error }) {
	const status = getErrorStatus(error)
	const isForbidden = status === 403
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

	return (
		<main className="mx-auto max-w-xl p-6 text-center h-screen flex flex-col" style={{ marginTop: '10%' }}>
			<h1 className="text-2xl font-semibold">Something went wrong</h1>
			<p className="mt-2 text-muted-foreground">
				Error {status}: {isInternalServerError ? 'Internal server error' : error.message}, please try again
			</p>
			{isInternalServerError && <p className="mt-2 text-muted-foreground">If this error persists, contact support.</p>}
			<button className="btn mt-4" onClick={() => window.location.reload()}>
				Reload
			</button>
		</main>
	)
}
