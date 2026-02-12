import { ProductCard } from '@/components/products/product-card'
import { resolveOrgIdBySlug, resolveProductIdBySlug } from '@/lib/shared/resolvers'
import { getProductAction } from '../actions'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; productSlug: string }> }) {
	const { orgSlug, productSlug } = await params

	// Resolve slugs to IDs
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const productId = await resolveProductIdBySlug(orgId, productSlug)

	// Fetch product data
	const productResponse = await getProductAction({ productId, orgId, params: { includeFields: { variants: true } } })

	if (productResponse.error) {
		throw new Error(productResponse.error.message)
	}

	const productData = productResponse.data

	return <ProductCard product={productData} orgSlug={orgSlug} />
}
