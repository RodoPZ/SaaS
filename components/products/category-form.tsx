'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
	CategoryOut,
	CreateCategoryOutput,
	ListCategoriesByOrgIdOutput,
	UpsertCategoryInput,
} from '@/lib/categories/categories.dtos'
import { ActionResponse } from '@/lib/shared/actions/response'
import { ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

const formSchema = z.object({
	name: z.string().min(1, {
		message: 'Category name is required.',
	}),
	active: z.boolean(),
	parentCategoryId: z.string().optional(),
	description: z.string().optional(),
	sortOrder: z.number().min(0),
})

type CategoryFormData = z.infer<typeof formSchema>

interface CategoryFormProps {
	orgId: string
	orgSlug: string
	upsertCategory: (categoryData: UpsertCategoryInput) => Promise<ActionResponse<CreateCategoryOutput>>
	categories: ActionResponse<ListCategoriesByOrgIdOutput>
	category?: CategoryOut
}

export function CategoryForm({ orgId, orgSlug, upsertCategory, categories, category }: CategoryFormProps) {
	const router = useRouter()
	const isNewRecord = !category
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

	const form = useForm<CategoryFormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: category?.name || undefined,
			active: category?.isActive ?? true,
			parentCategoryId: category?.parentId || undefined,
			description: category?.description || undefined,
			sortOrder: category?.sortOrder || 0,
		},
	})

	useEffect(() => {
		if (categories.error) {
			toast.error(categories.error.message)
		}
	}, [categories])

	const parentCategories = categories.data ?? []

	async function handleSubmit(values: CategoryFormData) {
		const categoryData: UpsertCategoryInput = {
			orgId,
			name: values.name,
			parentId: values.parentCategoryId || undefined,
			description: values.description,
			isActive: values.active,
			sortOrder: values.sortOrder,
			categoryId: category?.id,
		}

		const result = await upsertCategory(categoryData)

		if (result.error) {
			return toast.error(result.error.message)
		}

		router.push(`/orgs/${orgSlug}/products/config/categories`)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>{isNewRecord ? 'Add New Category' : 'Edit Category'}</CardTitle>
				<CardDescription>
					{isNewRecord
						? 'Create a new category for your products. Fill in the details below.'
						: 'Update the category details below.'}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Category Name</FormLabel>
									<FormControl>
										<Input placeholder="e.g. Electronics, Clothing" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="parentCategoryId"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Parent Category (Optional)</FormLabel>
									<Select onValueChange={field.onChange} value={field.value} disabled={parentCategories.length === 0}>
										<FormControl>
											<SelectTrigger>
												<SelectValue
													placeholder={
														parentCategories.length === 0 ? 'No categories available' : 'Select a parent category'
													}
												/>
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{parentCategories.map((parentCat) => (
												<SelectItem key={parentCat.id} value={parentCat.id}>
													{parentCat.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									{parentCategories.length === 0 && (
										<p className="text-xs text-muted-foreground">
											{categories.error ? 'Error loading categories' : "You don't have any categories yet"}
										</p>
									)}
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Description (Optional)</FormLabel>
									<FormControl>
										<Textarea placeholder="Describe this category..." className="min-h-[100px]" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="active"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
									<div className="space-y-0.5">
										<FormLabel className="text-base">Active</FormLabel>
										<div className="text-sm text-muted-foreground">
											Whether this category is active and available for use.
										</div>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						<Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
							<CollapsibleTrigger asChild>
								<Button variant="ghost" className="flex w-full items-center justify-between p-0">
									<span className="text-sm font-medium">Advanced Settings</span>
									<ChevronDown
										className={`h-4 w-4 transition-transform duration-200 ${isAdvancedOpen ? 'rotate-180' : ''}`}
									/>
								</Button>
							</CollapsibleTrigger>
							<CollapsibleContent className="space-y-4 pt-4">
								<FormField
									control={form.control}
									name="sortOrder"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Sort Order</FormLabel>
											<FormControl>
												<Input
													type="number"
													min="0"
													placeholder="0"
													{...field}
													onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</CollapsibleContent>
						</Collapsible>

						<div className="flex justify-end space-x-4">
							<Button type="button" variant="outline" onClick={() => router.back()}>
								Cancel
							</Button>
							<Button type="submit" disabled={form.formState.isSubmitting}>
								{form.formState.isSubmitting
									? `${isNewRecord ? 'Creating...' : 'Updating...'}`
									: `${isNewRecord ? 'Create' : 'Update'} Category`}
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	)
}
