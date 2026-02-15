'use client'

import { CategoryForm } from '@/components/products/category-form'
import { CategoriesTable } from '@/components/products/categories-table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import {
	type CreateCategoryOutput,
	type ListCategoriesByOrgIdOutput,
	type UpsertCategoryInput,
} from '@/lib/categories/categories.dtos'
import type { ActionResponse } from '@/lib/shared/actions/response'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface CategoriesPageContentProps {
	orgId: string
	orgSlug: string
	categories: ActionResponse<ListCategoriesByOrgIdOutput>
	upsertCategory: (categoryData: UpsertCategoryInput) => Promise<ActionResponse<CreateCategoryOutput>>
}

export function CategoriesPageContent({ orgId, orgSlug, categories, upsertCategory }: CategoriesPageContentProps) {
	const router = useRouter()
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
	const [editingCategory, setEditingCategory] = useState<ListCategoriesByOrgIdOutput[number] | null>(null)
	const categoryData = categories.data ?? []

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<div className="space-y-2">
					<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Categories</h2>
					<p className="leading-7">Manage your product categories here.</p>
				</div>
				<Button onClick={() => setIsCreateModalOpen(true)}>
					<Plus className="mr-2 h-4 w-4" />
					Add Category
				</Button>
			</div>

			{categoryData.length === 0 ? (
				<EmptyState title="No categories found" subtitle="Get started by creating your first category." />
			) : (
				<CategoriesTable categories={categoryData} onEdit={(category) => setEditingCategory(category)} />
			)}

			<Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
				<DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-8 sm:p-10">
					<DialogHeader>
						<DialogTitle>Add New Category</DialogTitle>
						<DialogDescription>Create a new category for your products.</DialogDescription>
					</DialogHeader>
					<CategoryForm
						orgId={orgId}
						orgSlug={orgSlug}
						upsertCategory={upsertCategory}
						categories={categories}
						onCancel={() => setIsCreateModalOpen(false)}
						onSuccess={() => {
							setIsCreateModalOpen(false)
							router.refresh()
						}}
					/>
				</DialogContent>
			</Dialog>

			<Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
				<DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-8 sm:p-10">
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
						<DialogDescription>Update category details.</DialogDescription>
					</DialogHeader>
					{editingCategory && (
						<CategoryForm
							orgId={orgId}
							orgSlug={orgSlug}
							upsertCategory={upsertCategory}
							categories={categories}
							category={editingCategory}
							onCancel={() => setEditingCategory(null)}
							onSuccess={() => {
								setEditingCategory(null)
								router.refresh()
							}}
						/>
					)}
				</DialogContent>
			</Dialog>
		</div>
	)
}
