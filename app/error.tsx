'use client'

import { ErrorPage } from '@/components/ui/error-page'

export default function GlobalError({ error }: { error: unknown }) {
	return <ErrorPage error={error} />
}
