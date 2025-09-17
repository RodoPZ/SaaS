'use server'

import { AddOrganizationButton } from '@/components/organizations/addOrganizationButton'
import { OrganizationsTable } from '@/components/organizations/table'
import { getMyOrganizations } from './actions'

export default async function Page() {
	const orgs = await getMyOrganizations()

	return (
		<div>
			<div className="flex justify-between">
				<h1>Organizations</h1>
				<AddOrganizationButton />
			</div>

			<OrganizationsTable orgs={orgs} />
		</div>
	)
}
