'use client'

import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ListProductsOutput } from '@/lib/products/products.dtos'
import { ChevronDown, ChevronRight, CornerDownRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Fragment, useState } from 'react'


const formatAttributes = (attributes: { key: string; value: string }[] | null) => {
	if (!attributes || attributes.length === 0) return '-'
	return attributes.map((attribute) => `${attribute.key}: ${attribute.value}`).join(', ')
}

export function ProductsTable({ products, orgSlug }: { products: ListProductsOutput; orgSlug: string }) {
	const [openProductIds, setOpenProductIds] = useState<Set<string>>(new Set())
	const router = useRouter()

	const toggleProduct = (productId: string) => {
		setOpenProductIds((prev) => {
			const next = new Set(prev)
			if (next.has(productId)) {
				next.delete(productId)
			} else {
				next.add(productId)
			}
			return next
		})
	}

	return (
		<Table>
			<TableCaption>A list of all products.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead />
					<TableHead>Name</TableHead>
					<TableHead>Brand</TableHead>
					<TableHead>Description</TableHead>
					<TableHead>Status</TableHead>
					<TableHead>Variants</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{products.length === 0 ? (
					<TableRow>
						<TableCell colSpan={6} className="text-muted-foreground">
							No products found.
						</TableCell>
					</TableRow>
				) : (
					products.map((product) => (
						<Fragment key={product.id}>
							<TableRow
								className="cursor-pointer hover:bg-muted/50"
								onClick={(e) => {
									// Prevent navigation if clicking on the expand button
									if ((e.target as HTMLElement).closest('button')) {
										e.stopPropagation()
										return
									}
									router.push(`/orgs/${orgSlug}/products/${product.slug}`)
								}}
							>
								<TableCell className="w-8">
									<button
										type="button"
										className="inline-flex items-center justify-center rounded-md p-1 hover:bg-muted"
										onClick={(e) => {
											e.stopPropagation()
											toggleProduct(product.id)
										}}
										aria-expanded={openProductIds.has(product.id)}
										aria-label={openProductIds.has(product.id) ? 'Collapse variants' : 'Expand variants'}
									>
										{openProductIds.has(product.id) ? (
											<ChevronDown className="h-4 w-4" />
										) : (
											<ChevronRight className="h-4 w-4" />
										)}
									</button>
								</TableCell>
								<TableCell className="font-medium">{product.name}</TableCell>
								<TableCell>{product.brand || '-'}</TableCell>
								<TableCell className="max-w-xs truncate">{product.description || '-'}</TableCell>
								<TableCell>
									<Badge variant={product.is_active ? 'default' : 'secondary'}>
										{product.is_active ? 'Active' : 'Inactive'}
									</Badge>
								</TableCell>
								<TableCell>{product.variants.length}</TableCell>
							</TableRow>
							{openProductIds.has(product.id) && (
								<TableRow className="hover:bg-transparent">
									<TableCell colSpan={6}>
										<Table>
											<TableHeader>
												<TableRow className="[&>th]:border-b [&>th]:border-border [&>th:first-child]:border-b-0">
													<TableHead>
														<CornerDownRight className="h-4 w-4" />
													</TableHead>
													<TableHead>SKU</TableHead>
													<TableHead>Barcode</TableHead>
													<TableHead>Attributes</TableHead>
													<TableHead>Status</TableHead>
													<TableHead>Created</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody className="[&>tr:last-child>td]:border-b-0">
												{product.variants.length === 0 ? (
													<TableRow className="[&>td]:border-b [&>td]:border-border">
														<TableCell colSpan={5} className="text-muted-foreground">
															No variants.
														</TableCell>
													</TableRow>
												) : (
													product.variants.map((variant) => (
														<TableRow
															key={variant.id}
															className="[&>td]:border-b [&>td]:border-border cursor-pointer hover:bg-muted/50"
															onClick={() => {
																router.push(
																	`/orgs/${orgSlug}/products/${product.slug}?focus=variants&variant=${variant.id}`
																)
															}}
														>
															<TableCell className="w-8" />
															<TableCell className="font-medium">{variant.sku}</TableCell>
															<TableCell>{variant.barcode || '-'}</TableCell>
															<TableCell className="max-w-xs truncate">
																{formatAttributes(variant.attributes)}
															</TableCell>
															<TableCell>
																<Badge variant={variant.is_active ? 'default' : 'secondary'}>
																	{variant.is_active ? 'Active' : 'Inactive'}
																</Badge>
															</TableCell>
															<TableCell>{new Date(variant.created_at).toLocaleDateString()}</TableCell>
														</TableRow>
													))
												)}
											</TableBody>
										</Table>
									</TableCell>
								</TableRow>
							)}
						</Fragment>
					))
				)}
			</TableBody>
		</Table>
	)
}
