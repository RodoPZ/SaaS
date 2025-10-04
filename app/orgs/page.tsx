import { redirect } from 'next/navigation'
import { listOrganizations } from './actions'

export default async function HomePage() {
	const orgs = await listOrganizations()
	const firstOrg = orgs[0]
	return redirect(`/orgs/${firstOrg.slug}`)
}
