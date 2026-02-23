import { ProductsTable } from '@/components/products/products-table'
import { NoPermissions } from '@/components/shared/no-permissions'
import { Button } from '@/components/ui/button'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { canAccessLocations } from '@/lib/shared/casl/canAccessLocations'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { listProductsAction } from './actions'

export default async function ProductsPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const { orgSlug } = await params
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const ability = await getAbilityFor(orgId)
	const hasProductPermission = canAccessLocations(ability, {
		action: 'read',
		subject: 'product',
	})
	if (!hasProductPermission) {
		return <NoPermissions title="Products" />
	}
	const products = await listProductsAction({ orgId, params: { includeFields: { variants: true } } })

	if (products.error) {
		throw new Error(products.error.message)
	}

	const productsData = products.data

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<div className="space-y-2">
					<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Products</h2>
					<p className="leading-7 ">You can manage your products here.</p>
				</div>
				<Button asChild>
					<Link href={`/orgs/${orgSlug}/products/new`}>
						<Plus className="mr-2 h-4 w-4" />
						Add Product
					</Link>
				</Button>
			</div>
			<ProductsTable products={productsData} orgSlug={orgSlug} />
		</div>
	)
}
