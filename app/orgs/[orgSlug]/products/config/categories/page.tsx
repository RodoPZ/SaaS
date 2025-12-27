import { CategoriesTable } from '@/components/products/categories-table'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { listCategoriesAction } from './actions'

export default async function CategoriesPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const categories = await listCategoriesAction(orgId)

	if (categories.error) {
		throw new Error(categories.error.message)
	}

	const categoryData = categories.data

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<div className="space-y-2">
					<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Categories</h2>
					<p className="leading-7">Manage your product categories here.</p>
				</div>
				<Button asChild>
					<Link href={`/orgs/${orgSlug}/products/config/categories/new`}>
						<Plus className="mr-2 h-4 w-4" />
						Add Category
					</Link>
				</Button>
			</div>
			{categoryData.length === 0 ? (
				<EmptyState title="No categories found" subtitle="Get started by creating your first category." />
			) : (
				<CategoriesTable categories={categoryData} />
			)}
		</div>
	)
}
