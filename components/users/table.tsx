import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UsersTableRow } from '@/components/users/tableRow'
import { UserOut } from '@/lib/dtos/users'

export function UsersTable({ users }: { users: UserOut[] }) {
	return (
		<Table>
			<TableCaption>A list of all users.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Username</TableHead>
					<TableHead>Email</TableHead>
					<TableHead>Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{users.map((user) => (
					<UsersTableRow key={user.id} user={user} />
				))}
			</TableBody>
		</Table>
	)
}
