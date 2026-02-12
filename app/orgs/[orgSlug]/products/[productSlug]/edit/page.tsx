import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug, resolveProductIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../../locations/actions'
import { getProductAction, updateBaseProductAction } from '../../actions'

export default async function ProductPage({ params }: { params: Promise<{ orgSlug: string; productSlug: string }> }) {
	const { orgSlug, productSlug } = await params

	const orgId = await resolveOrgIdBySlug(orgSlug)
	const productId = await resolveProductIdBySlug(orgId, productSlug)

	const [locations, product] = await Promise.all([listLocationsAction(orgId), getProductAction({ productId, orgId })])

	if (locations.error || product.error) {
		const errorMessage = locations.error?.message || product.error?.message
		throw new Error(errorMessage)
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
				product={productData}
				updateBaseProduct={updateBaseProductAction}
			/>
		</div>
	)
}
