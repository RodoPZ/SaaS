import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug, resolveProductIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../../locations/actions'
import { getProductAction, updateBaseProductAction } from '../../actions'
import { listCategoriesAction } from '../../config/categories/actions'

export default async function ProductPage({ params }: { params: Promise<{ orgSlug: string; productSlug: string }> }) {
	const { orgSlug, productSlug } = await params

	const orgId = await resolveOrgIdBySlug(orgSlug)
	const productId = await resolveProductIdBySlug(orgId, productSlug)

	const [locations, categories, product] = await Promise.all([
		listLocationsAction(orgId),
		listCategoriesAction(orgId),
		getProductAction({ productId, orgId }),
	])

	if (product.error) {
		throw new Error(product.error.message)
	}

	const productData = product.data

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Edit Base Product</h2>
				<p className="leading-7">Update your base product information.</p>
			</div>
			<ProductForm
				orgSlug={orgSlug}
				orgId={orgId}
				locations={locations}
				categories={categories}
				product={productData}
				updateBaseProduct={updateBaseProductAction}
			/>
		</div>
	)
}
