import { redirect } from 'next/navigation'
import { getMyOrganizations } from './orgs/actions'

export default async function HomePage() {
	const orgs = await getMyOrganizations()
	const firstOrg = orgs[0]
	return redirect(`/orgs/${firstOrg.slug}`)
}
