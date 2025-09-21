'use client'
import { UserOut } from '@/lib/dtos/users'
import { TableCell, TableRow } from '../ui/table'

export function UsersTableRow({ user }: { user: UserOut }) {
	return (
		<TableRow key={user.id}>
			<TableCell className="font-medium">{user.name}</TableCell>
		</TableRow>
	)
}
