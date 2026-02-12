import { CategoryForm } from '@/components/products/category-form'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { listCategoriesAction, upsertCategoryAction } from '../actions'

export default async function AddCategoryPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	// Fetch parent categories
	const categories = await listCategoriesAction(orgId)

	return (
		<div className="space-y-4">
			<CategoryForm orgId={orgId} orgSlug={orgSlug} upsertCategory={upsertCategoryAction} categories={categories} />
		</div>
	)
}
