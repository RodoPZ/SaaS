import { LocationsTableRow } from '@/components/locations/tableRow'
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ListLocationsByOrgIdOutput, LocationOut } from '@/lib/locations/locations.dtos'

export function LocationsTable({ locations }: { locations: ListLocationsByOrgIdOutput }) {
	return (
		<Table>
			<TableCaption>A list of all locations.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Type</TableHead>
					<TableHead>Code</TableHead>
					<TableHead>Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{locations.map((location: LocationOut) => (
					<LocationsTableRow key={location.id} location={location} />
				))}
			</TableBody>
		</Table>
	)
}
