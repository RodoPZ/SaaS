import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { GetProductOutput, ProductVariant } from '@/lib/products/products.dtos'
import { Calendar, Edit, Package, Plus, Tag } from 'lucide-react'
import Link from 'next/link'

export function ProductCard({ product, orgSlug }: { product: GetProductOutput; orgSlug: string }) {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="space-y-2">
					<div className="flex items-center gap-2">
						<Package className="h-8 w-8" />
						<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{product.name}</h2>
					</div>
					<p className="leading-7 text-muted-foreground">Product details and information.</p>
				</div>
				<Button asChild>
					<Link href={`/orgs/${orgSlug}/products/${product.slug}/edit`}>
						<Edit className="mr-2 h-4 w-4" />
						Edit Product
					</Link>
				</Button>
			</div>

			{/* Product Information */}
			<div className="grid gap-6 md:grid-cols-2">
				{/* Basic Information */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Package className="h-5 w-5" />
							Basic Information
						</CardTitle>
						<CardDescription>Core product details</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4">
							<div>
								<label className="text-sm font-medium text-muted-foreground">Name</label>
								<p className="text-sm">{product.name}</p>
							</div>

							{product.brand && (
								<div>
									<label className="text-sm font-medium text-muted-foreground">Brand</label>
									<p className="text-sm">{product.brand}</p>
								</div>
							)}

							{product.description && (
								<div>
									<label className="text-sm font-medium text-muted-foreground">Description</label>
									<p className="text-sm">{product.description}</p>
								</div>
							)}

							<div>
								<label className="text-sm font-medium text-muted-foreground">Status</label>
								<div className="mt-1">
									<Badge variant={product.is_active ? 'default' : 'secondary'}>
										{product.is_active ? 'Active' : 'Inactive'}
									</Badge>
								</div>
							</div>

							{product.tags && product.tags.length > 0 && (
								<div>
									<label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
										<Tag className="h-4 w-4" />
										Tags
									</label>
									<div className="flex flex-wrap gap-1 mt-1">
										{product.tags.map((tag: string) => (
											<Badge key={tag} variant="outline">
												{tag}
											</Badge>
										))}
									</div>
								</div>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Timestamps */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Calendar className="h-5 w-5" />
							Timeline
						</CardTitle>
						<CardDescription>Creation and update information</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<label className="text-sm font-medium text-muted-foreground">Created</label>
							<p className="text-sm">
								{new Date(product.created_at).toLocaleDateString('en-US', {
									year: 'numeric',
									month: 'long',
									day: 'numeric',
									hour: '2-digit',
									minute: '2-digit',
								})}
							</p>
						</div>

						<div>
							<label className="text-sm font-medium text-muted-foreground">Last Updated</label>
							<p className="text-sm">
								{new Date(product.updated_at).toLocaleDateString('en-US', {
									year: 'numeric',
									month: 'long',
									day: 'numeric',
									hour: '2-digit',
									minute: '2-digit',
								})}
							</p>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Product Variants */}
			{product.variants && product.variants.length > 0 && (
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle>Product Variants</CardTitle>
								<CardDescription>Available product variations</CardDescription>
							</div>
							<Button variant="outline" size="sm" asChild>
								<Link href={`/orgs/${orgSlug}/products/${product.slug}/variants/new`}>
									<Plus className="mr-2 h-4 w-4" />
									Add Variant
								</Link>
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{product.variants.map((variant: ProductVariant, index: number) => (
								<div key={variant.id} className="p-2">
									<div className="grid gap-4 md:grid-cols-3">
										<div>
											<label className="text-sm font-medium text-muted-foreground">SKU</label>
											<p className="text-sm font-mono">{variant.sku}</p>
										</div>

										{variant.barcode && (
											<div>
												<label className="text-sm font-medium text-muted-foreground">Barcode</label>
												<p className="text-sm font-mono">{variant.barcode}</p>
											</div>
										)}

										<div>
											<label className="text-sm font-medium text-muted-foreground">Status</label>
											<div className="mt-1">
												<Badge variant={variant.is_active ? 'default' : 'secondary'}>
													{variant.is_active ? 'Active' : 'Inactive'}
												</Badge>
											</div>
										</div>
									</div>

									{variant.attributes && variant.attributes.length > 0 && (
										<div className="mt-3">
											<label className="text-sm font-medium text-muted-foreground">Attributes</label>
											<div className="flex flex-wrap gap-1 mt-1">
												{variant.attributes.map((attr: { key: string; value: string }, attrIndex: number) => (
													<Badge key={attrIndex} variant="outline">
														{attr.key}: {attr.value}
													</Badge>
												))}
											</div>
										</div>
									)}

									<div className="mt-4 flex justify-end">
										<Button variant="outline" size="sm" asChild>
											<Link href={`/orgs/${orgSlug}/products/${product.slug}/variants/${variant.id}/edit`}>
												<Edit className="mr-2 h-4 w-4" />
												Edit Variant
											</Link>
										</Button>
									</div>
									{index < (product?.variants?.length ?? 0) - 1 && <Separator className="mt-4" />}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	)
}
