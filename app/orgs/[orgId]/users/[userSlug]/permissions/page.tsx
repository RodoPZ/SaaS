import { Suspense } from 'react'
import { PermissionsUI } from './permissions-ui'

export default function Page() {
	// You can fetch server data here later and pass as props.
	return (
		<Suspense fallback={<div className="p-6">Loading…</div>}>
			<PermissionsUI />
		</Suspense>
	)
}
