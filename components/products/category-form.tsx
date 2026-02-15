'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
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
	onSuccess?: () => void
	onCancel?: () => void
}

export function CategoryForm({
	orgId,
	orgSlug,
	upsertCategory,
	categories,
	category,
	onSuccess,
	onCancel,
}: CategoryFormProps) {
	const router = useRouter()
	const isNewRecord = !category
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

	const form = useForm<CategoryFormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: category?.name ?? '',
			active: category?.isActive ?? true,
			parentCategoryId: category?.parentId ?? '',
			description: category?.description ?? '',
			sortOrder: category?.sortOrder || 0,
		},
	})

	useEffect(() => {
		if (categories.error) {
			toast.error(categories.error.message)
		}
	}, [categories])

	const parentCategories = (categories.data ?? []).filter((parentCategory) => parentCategory.id !== category?.id)

	async function handleSubmit(values: CategoryFormData) {
		const categoryData: UpsertCategoryInput = {
			orgId,
			name: values.name,
			parentId: values.parentCategoryId || undefined,
			description: values.description?.trim() ? values.description : undefined,
			isActive: values.active,
			sortOrder: values.sortOrder,
			categoryId: category?.id,
		}

		const result = await upsertCategory(categoryData)

		if (result.error) {
			return toast.error(result.error.message)
		}

		if (onSuccess) {
			onSuccess()
			return
		}

		router.push(`/orgs/${orgSlug}/products/config/categories`)
	}

	return (
		<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
			<div className="grid grid-cols-12 gap-4">
				<Controller
					control={form.control}
					name="name"
					render={({ field, fieldState }) => (
						<Field className="col-span-12 md:col-span-6" data-invalid={!!fieldState.error}>
							<FieldLabel>Category Name</FieldLabel>
							<Input placeholder="e.g. Electronics, Clothing" {...field} value={field.value ?? ''} />
							<FieldError errors={[fieldState.error]} />
						</Field>
					)}
				/>

				<Controller
					control={form.control}
					name="parentCategoryId"
					render={({ field, fieldState }) => (
						<Field className="col-span-12 md:col-span-6" data-invalid={!!fieldState.error}>
							<FieldLabel>Parent Category (Optional)</FieldLabel>
							<Select onValueChange={field.onChange} value={field.value ?? ''} disabled={parentCategories.length === 0}>
								<SelectTrigger aria-invalid={!!fieldState.error}>
									<SelectValue
										placeholder={parentCategories.length === 0 ? 'No categories available' : 'Select a parent category'}
									/>
								</SelectTrigger>
								<SelectContent>
									{parentCategories.map((parentCat) => (
										<SelectItem key={parentCat.id} value={parentCat.id}>
											{parentCat.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{parentCategories.length === 0 && (
								<FieldDescription className="text-xs">
									{categories.error ? 'Error loading categories' : 'No categories have been created.'}
								</FieldDescription>
							)}
							<FieldError errors={[fieldState.error]} />
						</Field>
					)}
				/>
			</div>

			<Controller
				control={form.control}
				name="description"
				render={({ field, fieldState }) => (
					<Field data-invalid={!!fieldState.error}>
						<FieldLabel>Description (Optional)</FieldLabel>
						<Textarea
							placeholder="Describe this category..."
							className="min-h-[100px]"
							{...field}
							value={field.value ?? ''}
						/>
						<FieldError errors={[fieldState.error]} />
					</Field>
				)}
			/>

			<Controller
				control={form.control}
				name="active"
				render={({ field, fieldState }) => (
					<Field
						orientation="horizontal"
						className="items-center justify-between rounded-lg border p-4"
						data-invalid={!!fieldState.error}
					>
						<div className="space-y-0.5">
							<FieldLabel className="text-base">Active</FieldLabel>
							<FieldDescription className="text-sm">
								Whether this category is active and available for use.
							</FieldDescription>
						</div>
						<Switch checked={field.value} onCheckedChange={field.onChange} aria-invalid={!!fieldState.error} />
						<FieldError errors={[fieldState.error]} />
					</Field>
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
					<Controller
						control={form.control}
						name="sortOrder"
						render={({ field, fieldState }) => (
							<Field data-invalid={!!fieldState.error}>
								<FieldLabel>Sort Order</FieldLabel>
								<Input
									type="number"
									min="0"
									placeholder="0"
									{...field}
									onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
								/>
								<FieldDescription>This number is used for sorting categories.</FieldDescription>
								<FieldError errors={[fieldState.error]} />
							</Field>
						)}
					/>
				</CollapsibleContent>
			</Collapsible>

			<div className="flex justify-end space-x-4">
				<Button
					type="button"
					variant="outline"
					onClick={() => {
						if (onCancel) {
							onCancel()
							return
						}
						router.back()
					}}
				>
					Cancel
				</Button>
				<Button type="submit" disabled={form.formState.isSubmitting}>
					{form.formState.isSubmitting
						? `${isNewRecord ? 'Creating...' : 'Updating...'}`
						: `${isNewRecord ? 'Create' : 'Update'} Category`}
				</Button>
			</div>
		</form>
	)
}
