import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UsersTableRow } from '@/components/users/tableRow'
import { UserOut } from '@/lib/users/users.dtos'

export function UsersTable({ users, currentUserId }: { users: UserOut[]; currentUserId?: string }) {
	return (
		<Table>
			<TableCaption>A list of all users.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Email</TableHead>
					<TableHead>Type</TableHead>
					<TableHead>Quick Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{users.map((user) => (
					<UsersTableRow key={user.id} user={user} isCurrentUser={user.id === currentUserId} />
				))}
			</TableBody>
		</Table>
	)
}
