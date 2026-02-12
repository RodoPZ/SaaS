import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug, resolveProductIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../../../locations/actions'
import { createVariantAction, getProductAction } from '../../../actions'

export default async function NewVariantPage({
	params,
}: {
	params: Promise<{ orgSlug: string; productSlug: string }>
}) {
	const { orgSlug, productSlug } = await params

	// Get the product data
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const productId = await resolveProductIdBySlug(orgId, productSlug)

	const locations = await listLocationsAction(orgId)
	const product = await getProductAction({ productId, orgId })

	if (product.error) {
		throw new Error(product.error.message)
	}

	const productData = product.data

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Create New Variant</h2>
				<p className="leading-7">Add a new variant to {productData?.name}.</p>
			</div>
			<ProductForm
				orgSlug={orgSlug}
				orgId={orgId}
				product={productData}
				locations={locations}
				createVariant={createVariantAction}
			/>
		</div>
	)
}
