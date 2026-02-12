import { ProductForm } from '@/components/products/product-form'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { listLocationsAction } from '../../locations/actions'
import { createProductAction } from '../actions'

export default async function AddProductPage({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const locations = await listLocationsAction(orgId)

	return (
		<div className="space-y-4">
			<ProductForm orgSlug={orgSlug} orgId={orgId} createProduct={createProductAction} locations={locations} />
		</div>
	)
}
