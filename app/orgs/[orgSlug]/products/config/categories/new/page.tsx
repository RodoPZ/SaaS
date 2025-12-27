import { CategoryForm } from '@/components/products/category-form'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { createCategoryAction } from '../actions'

export default async function AddCategoryPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	return (
		<div className="space-y-4">
			<CategoryForm orgId={orgId} orgSlug={orgSlug} createCategory={createCategoryAction} />
		</div>
	)
}
