'use client'

import { useEffect } from 'react'
interface ErrorPageProps {
	error: unknown
}

export function ErrorPage({ error }: ErrorPageProps) {
	useEffect(() => {
		// Optional: log to Sentry or console
		// console.error(error)
	}, [error])

	return (
		<main className="mx-auto max-w-xl p-6 text-center h-screen flex flex-col" style={{ marginTop: '10%' }}>
			<h1 className="text-2xl font-semibold">Something went wrong</h1>
			<p className="mt-2 text-muted-foreground">Please try again, if this error persists, contact support.</p>
			<button className="btn mt-4" onClick={() => window.location.reload()}>
				Reload
			</button>
		</main>
	)
}
