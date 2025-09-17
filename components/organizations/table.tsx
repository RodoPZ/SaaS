import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { OrganizationOut } from '@/lib/dtos/organizations'

export function OrganizationsTable({ orgs }: { orgs: OrganizationOut[] }) {
	return (
		<Table>
			<TableCaption>A list of all your organizations.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead className="w-[100px]">Organization</TableHead>
					<TableHead>Role</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{orgs.map((organization) => (
					<TableRow key={organization.organizationId}>
						<TableCell className="font-medium">{organization.name}</TableCell>
						<TableCell>{organization.role}</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}
