import { redirect } from 'next/navigation'
import { getMyOrganizations } from './actions'

export default async function HomePage() {
	const orgs = await getMyOrganizations()
	const firstOrg = orgs[0]
	return redirect(`/orgs/${firstOrg.slug}`)
}
