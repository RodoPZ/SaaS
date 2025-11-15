'use client'

import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'

interface ErrorWithName extends Error {
	name: string
	code?: number
	status?: number
}

export default function GlobalError({ error }: { error: unknown }) {
	const isForbidden =
		(error as ErrorWithName)?.name === 'ForbiddenError' ||
		(error as ErrorWithName)?.code === 403 ||
		(error as ErrorWithName)?.status === 403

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
			<p className="mt-2 text-muted-foreground">Please try again.</p>
			<button className="btn mt-4" onClick={() => window.location.reload()}>
				Reload
			</button>
		</main>
	)
}
