import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../../../../locations/actions'
import { getVariantAction, updateVariantAction } from '../../../../actions'

export default async function VariantEditPage({
	params,
}: {
	params: Promise<{ orgSlug: string; productSlug: string; variantSlug: string }>
}) {
	const { orgSlug, variantSlug } = await params

	// Get the product data
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const [locations, variant] = await Promise.all([
		listLocationsAction(orgId),
		getVariantAction({ orgId, variantId: variantSlug, params: { includeFields: { product: true } } }),
	])

	// Find the specific variant
	if (variant.error) {
		throw new Error(variant.error.message)
	}

	const variantData = variant.data
	const productData = variantData.product

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Edit Variant</h2>
				<p className="leading-7">Update variant information for {productData?.name}.</p>
			</div>
			<ProductForm
				orgSlug={orgSlug}
				orgId={orgId}
				locations={locations}
				variant={variantData}
				product={productData}
				updateVariant={updateVariantAction}
			/>
		</div>
	)
}
