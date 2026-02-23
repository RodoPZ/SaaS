'use client'
import { useAbility } from '@/lib/shared/casl/AbilityProvider'
import { canAccessLocations } from '@/lib/shared/casl/canAccessLocations'
import { UserOut } from '@/lib/users/users.dtos'
import { Edit, Shield, User } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '../ui/button'
import { TableCell, TableRow } from '../ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
export function UsersTableRow({ user, isCurrentUser = false }: { user: UserOut; isCurrentUser?: boolean }) {
	const router = useRouter()

	const ability = useAbility()
	const canWritePermissions = canAccessLocations(ability, {
		action: 'write',
		subject: 'user',
	})

	return (
		<TableRow
			key={user.slug}
			onClick={() => {
				router.push(`./users/${user.slug}`)
			}}
			className="cursor-pointer hover:bg-muted/50"
		>
			<TableCell className="font-medium flex items-center gap-2">
				{user.name}
				{isCurrentUser && (
					<Tooltip>
						<TooltipTrigger asChild>
							<span className="inline-block">
								<User className="size-4 text-muted-foreground" />
							</span>
						</TooltipTrigger>
						<TooltipContent>
							<p>Current User</p>
						</TooltipContent>
					</Tooltip>
				)}
			</TableCell>
			<TableCell>{user.email}</TableCell>
			<TableCell>{user.isSuperAdmin ? 'Super Admin' : 'Personalized'}</TableCell>
			<TableCell className="flex gap-2">
				<Tooltip>
					<TooltipTrigger asChild>
						<span className="inline-block">
							<Button
								variant="secondary"
								size="icon"
								className={`size-8 ${user.isSuperAdmin ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-200 cursor-pointer'}`}
								disabled={user.isSuperAdmin}
								onClick={(e) => {
									if (user.isSuperAdmin) return
									e.stopPropagation()
									router.push(`./users/${user.slug}/permissions`)
								}}
							>
								<Shield className="size-4" />
							</Button>
						</span>
					</TooltipTrigger>
					<TooltipContent>
						<p>{user.isSuperAdmin ? 'Super admins have all permissions enabled' : 'Permissions'}</p>
					</TooltipContent>
				</Tooltip>
				<Tooltip>
					<div>
						<TooltipTrigger asChild>
							<div
								className="inline-block"
								onClick={(e) => {
									e.stopPropagation()
									if (!canWritePermissions && !isCurrentUser) return
									router.push(`./users/${user.slug}/edit`)
								}}
							>
								<Button
									variant="secondary"
									size="icon"
									className="size-8 hover:bg-gray-200 cursor-pointer"
									disabled={!canWritePermissions && !isCurrentUser}
								>
									<Edit className="size-4" />
								</Button>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>{canWritePermissions || isCurrentUser ? 'Edit' : "You don't have edit permissions for this user"}</p>
						</TooltipContent>
					</div>
				</Tooltip>
			</TableCell>
		</TableRow>
	)
}
