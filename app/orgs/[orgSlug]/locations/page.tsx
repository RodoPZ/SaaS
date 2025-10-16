import { LocationsTable } from '@/components/locations/table'
import { Button } from '@/components/ui/button'
import { Can } from '@/lib/casl/Can'
import { resolveOrgIdBySlug } from '@/lib/resolvers'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { listLocations } from './actions'

export default async function LocationsPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const locations = await listLocations(orgId)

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
			<LocationsTable locations={locations} />
		</div>
	)
}
