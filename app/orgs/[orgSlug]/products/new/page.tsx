import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../locations/actions'
import { createProductAction } from '../actions'
import { listCategoriesAction } from '../config/categories/actions'

export default async function AddProductPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const [locations, categories] = await Promise.all([listLocationsAction(orgId), listCategoriesAction(orgId)])

	return (
		<div className="space-y-4">
			<ProductForm
				orgSlug={orgSlug}
				orgId={orgId}
				createProduct={createProductAction}
				locations={locations}
				categories={categories}
			/>
		</div>
	)
}
