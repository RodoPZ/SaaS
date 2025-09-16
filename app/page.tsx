import { getMyOrganizations } from './actions'

export default async function Page() {
	const orgs = await getMyOrganizations()

	return (
		<div>
			<h1>Organizations</h1>
			<ul>
				{orgs.map((o) => (
					<li key={o.organizationId}>
						{o.name} {o.role ? `— ${o.role}` : ''}
					</li>
				))}
			</ul>
		</div>
	)
}
