import { CategoriesPageContent } from '@/components/products/categories-page-content'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { listCategoriesAction, upsertCategoryAction } from './actions'

export default async function CategoriesPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const categories = await listCategoriesAction(orgId)

	if (categories.error) {
		throw new Error(categories.error.message)
	}

	return (
		<CategoriesPageContent
			orgId={orgId}
			orgSlug={orgSlug}
			categories={categories}
			upsertCategory={upsertCategoryAction}
		/>
	)
}
