'use client'
import { UserOut } from '@/lib/dtos/users'
import { Shield } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '../ui/button'
import { TableCell, TableRow } from '../ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
export function UsersTableRow({ user }: { user: UserOut }) {
	const router = useRouter()

	return (
		<TableRow
			key={user.slug}
			onClick={() => {
				router.push(`./users/${user.slug}`)
			}}
			className="cursor-pointer hover:bg-muted/50"
		>
			<TableCell className="font-medium">{user.name}</TableCell>
			<TableCell>{user.username}</TableCell>
			<TableCell>{user.email}</TableCell>
			<TableCell className="flex gap-2">
				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							variant="secondary"
							size="icon"
							className="size-8 hover:bg-gray-200 cursor-pointer"
							onClick={(e) => {
								e.stopPropagation()
								router.push(`./users/${user.id}/permissions`)
							}}
						>
							<Shield className="size-4" />
						</Button>
					</TooltipTrigger>
					<TooltipContent>
						<p>Permissions</p>
					</TooltipContent>
				</Tooltip>
			</TableCell>
		</TableRow>
	)
}
