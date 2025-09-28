import { getUserById } from '@/app/orgs/[orgSlug]/users/actions'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { UserCardActions } from '@/components/users/user-card-actions'
import { resolveUserIdBySlug } from '@/lib/resolvers'

export default async function UserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { userSlug } = await params

	// Resolve user slug to user ID on server side
	const userId = await resolveUserIdBySlug(userSlug)

	const user = await getUserById(userId)

	if (!user) {
		return <div>User not found</div>
	}

	return (
		<Card>
			<CardHeader>
				<div className="flex items-start justify-between">
					<div>
						<CardTitle>
							<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{user.name}</h2>
						</CardTitle>
						<CardDescription>
							<p className="text-lg">User details and information.</p>
						</CardDescription>
					</div>
					<UserCardActions />
				</div>
			</CardHeader>
			<CardContent className="grid grid-cols-[100px_auto_1fr] grid-rows-3 gap-2 items-center min-h-16">
				{/* Labels column - explicit positioning */}
				<div className="col-start-1 row-start-1 text-right font-medium">Email</div>
				<div className="col-start-1 row-start-2 text-right font-medium">Slug</div>
				<div className="col-start-1 row-start-3 text-right font-medium">ID</div>
				{/* Separator column - spans all rows */}
				<div className="col-start-2 row-start-1 row-span-3 flex items-center justify-center">
					<Separator
						orientation="vertical"
						className="mr-2 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-0.5"
					/>{' '}
				</div>
				{/* Values column - explicit positioning */}
				<div className="col-start-3 row-start-1 text-left">{user.email}</div>
				<div className="col-start-3 row-start-2 text-left">{user.slug}</div>
				<div className="col-start-3 row-start-3 text-left">{user.id}</div>
			</CardContent>
			<CardFooter className="flex justify-center"></CardFooter>
		</Card>
	)
}
