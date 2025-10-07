'use client'
import { UserOut } from '@/lib/dtos/users'
import { Edit, Shield } from 'lucide-react'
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
			<TableCell>{user.email}</TableCell>
			<TableCell className="flex gap-2">
				<Tooltip>
					<div>
						<TooltipTrigger asChild>
							<div
								className="inline-block"
								onClick={(e) => {
									e.stopPropagation()
									router.push(`./users/${user.slug}/permissions`)
								}}
							>
								<Button variant="secondary" size="icon" className="size-8 hover:bg-gray-200 cursor-pointer">
									<Shield className="size-4" />
								</Button>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>Permissions</p>
						</TooltipContent>
					</div>
				</Tooltip>
				<Tooltip>
					<div>
						<TooltipTrigger asChild>
							<div
								className="inline-block"
								onClick={(e) => {
									e.stopPropagation()
									router.push(`./users/${user.slug}/edit`)
								}}
							>
								<Button variant="secondary" size="icon" className="size-8 hover:bg-gray-200 cursor-pointer">
									<Edit className="size-4" />
								</Button>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>Edit</p>
						</TooltipContent>
					</div>
				</Tooltip>
			</TableCell>
		</TableRow>
	)
}
