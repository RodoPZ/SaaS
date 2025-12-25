import { LocationsTable } from '@/components/locations/table'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Can } from '@/lib/shared/casl/Can'
import { isSuperAdmin } from '@/lib/shared/casl/buildAbility.server'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { listLocationsAction } from './actions'

export default async function LocationsPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const locations = await listLocationsAction(orgId)
	const userIsSuperAdmin = await isSuperAdmin()

	if (locations.error) {
		throw new Error(locations.error.message)
	}

	const locationData = locations.data

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<div className="space-y-2">
					<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Locations</h2>
					<p className="leading-7 ">You can manage your locations here.</p>
				</div>
				<Can I="write" this={{ __type: 'location' }}>
					<Button asChild>
						<Link href={`/orgs/${orgSlug}/locations/new`}>
							<Plus className="mr-2 h-4 w-4" />
							Add Location
						</Link>
					</Button>
				</Can>
			</div>
			{locationData.length === 0 ? (
				<EmptyState
					title="No locations found"
					subtitle={
						userIsSuperAdmin ? 'Get started by creating your first location.' : 'Only super users can create locations.'
					}
				/>
			) : (
				<LocationsTable locations={locationData} />
			)}
		</div>
	)
}
