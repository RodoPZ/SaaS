import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveCategoryIdBySlug, resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { notFound } from 'next/navigation'
import { getCategoryByIdAction } from '../actions'

export default async function CategoryShowPage({
	params,
}: {
	params: Promise<{ orgSlug: string; categorySlug: string }>
}) {
	const { orgSlug, categorySlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const ability = await getAbilityFor(orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'category')

	// Resolve category slug to category ID on server side
	const categoryId = await resolveCategoryIdBySlug(orgId, categorySlug)
	const category = await getCategoryByIdAction({ orgId, categoryId })

	if (category.error) {
		if (category.error.code === ERROR_CODES.NOT_FOUND) {
			notFound()
		}
		throw new Error(category.error.message)
	}

	const categoryData = category.data

	return (
		<Card>
			<CardHeader>
				<div className="flex items-start justify-between">
					<div>
						<CardTitle>
							<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{categoryData.name}</h2>
						</CardTitle>
						<CardDescription>
							<p className="text-lg">Category details and information.</p>
						</CardDescription>
					</div>
				</div>
			</CardHeader>
			<CardContent className="grid grid-cols-[100px_auto_1fr] grid-rows-4 gap-2 items-center min-h-16">
				{/* Labels column - explicit positioning */}
				<div className="col-start-1 row-start-1 text-right font-medium">Slug</div>
				<div className="col-start-1 row-start-2 text-right font-medium">Status</div>
				<div className="col-start-1 row-start-3 text-right font-medium">Parent</div>
				<div className="col-start-1 row-start-4 text-right font-medium">Description</div>
				{/* Separator column - spans all rows */}
				<div className="col-start-2 row-start-1 row-span-4 flex items-center justify-center">
					<Separator
						orientation="vertical"
						className="mr-2 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-0.5"
					/>
				</div>
				{/* Values column - explicit positioning */}
				<div className="col-start-3 row-start-1 text-left font-mono text-sm">{categoryData.slug}</div>
				<div className="col-start-3 row-start-2 text-left">
					<Badge variant={categoryData.isActive ? 'default' : 'secondary'}>
						{categoryData.isActive ? 'Active' : 'Inactive'}
					</Badge>
				</div>
				<div className="col-start-3 row-start-3 text-left">
					{categoryData.parentId ? (
						<span className="text-muted-foreground">Has parent category</span>
					) : (
						<span className="text-muted-foreground">No parent</span>
					)}
				</div>
				<div className="col-start-3 row-start-4 text-left">
					{categoryData.description || <span className="text-muted-foreground">No description</span>}
				</div>
			</CardContent>
			<CardFooter className="flex justify-center"></CardFooter>
		</Card>
	)
}
