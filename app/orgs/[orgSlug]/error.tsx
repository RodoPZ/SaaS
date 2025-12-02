'use client'

import { ErrorPage } from '@/components/ui/error-page'

export default function GlobalError({ error }: { error: Error }) {
	return <ErrorPage error={error} />
}
