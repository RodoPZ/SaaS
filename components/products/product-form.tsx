'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StepContent, StepNavigation, Stepper, type Step } from '@/components/ui/stepper'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ListCategoriesByOrgIdOutput } from '@/lib/categories/categories.dtos'
import { LocationOut } from '@/lib/locations/locations.dtos'
import {
	CreateProductOutput,
	GetProductOutput,
	GetVariantOutput,
	UpdateBaseProductOutput,
} from '@/lib/products/products.dtos'
import { ActionResponse } from '@/lib/shared/actions/response'
import { Plus, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

const formSchema = z.object({
	// Product fields
	name: z.string().min(1, {
		message: 'Product name is required.',
	}),
	isActive: z.boolean(),
	description: z.string().optional(),
	brand: z.string().optional(),
	categoryId: z.string().optional(),
	tags: z.array(z.string()).optional(),

	// Variant fields
	sku: z.string().optional(),
	barcode: z.string().optional(),
	attributes: z
		.array(
			z.object({
				key: z.string().min(1),
				value: z.string().min(1),
			})
		)
		.optional(),
	colorDraftError: z.string().optional(),
	sizeDraftError: z.string().optional(),
	otherDraftError: z.string().optional(),

	// Availability & Pricing
	basePrice: z
		.number()
		.min(0, {
			message: 'Base price must be positive.',
		})
		.optional(),
	locationOverrides: z
		.record(
			z.string(),
			z.object({
				price: z.number().min(0),
				useBasePrice: z.boolean(),
			})
		)
		.optional(),
})

type ProductFormData = z.infer<typeof formSchema>

// Define steps based on form mode
const steps: Step[] = [
	{
		id: 'product-info',
		title: 'Product Information',
		description: 'Basic product details',
	},
	{
		id: 'variant-info',
		title: 'Variant Information',
		description: 'SKU, barcode, and attributes',
	},
	{
		id: 'availability',
		title: 'Availability & Pricing',
		description: 'Set pricing and locations',
	},
]

export function ProductForm({
	orgSlug,
	orgId,
	locations,
	categories,
	createProduct,
	updateBaseProduct,
	updateVariant,
	createVariant,
	variant,
	product,
}: {
	orgSlug: string
	orgId: string
	variant?: GetVariantOutput
	product?: GetProductOutput
	locations: ActionResponse<LocationOut[]>
	categories?: ActionResponse<ListCategoriesByOrgIdOutput>
	createProduct?: (productData: unknown) => Promise<ActionResponse<CreateProductOutput>>
	updateBaseProduct?: (productData: unknown) => Promise<ActionResponse<UpdateBaseProductOutput>>
	updateVariant?: (variantData: unknown) => Promise<ActionResponse<GetVariantOutput>>
	createVariant?: (variantData: unknown) => Promise<ActionResponse<GetVariantOutput>>
}) {
	const router = useRouter()
	const [tagInput, setTagInput] = useState('')
	const [attributeKey, setAttributeKey] = useState('')
	const [attributeValue, setAttributeValue] = useState('')
	const [colorValue, setColorValue] = useState('')
	const [sizeValue, setSizeValue] = useState('')
	const [selectedLocationId, setSelectedLocationId] = useState('')
	const [skuWasManuallyEdited, setSkuWasManuallyEdited] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)

	const locationsData = locations.data ?? []
	const categoriesData = categories?.data ?? []

	// Editing state across product/variant flows
	const isEditing = (!!updateBaseProduct && !!product) || (!!updateVariant && !!variant)
	const isEditingVariant = !!updateVariant && !!variant
	const isAddingVariant = !!createVariant && !variant && !!product
	const isEditingProductOnly = !!updateBaseProduct && !!product && !isEditingVariant
	const isVariantOnlyFlow = isEditingVariant || isAddingVariant
	const isCreatingProduct = !!createProduct && !isEditing && !isAddingVariant
	const shouldAutoGenerateSku = isCreatingProduct || isAddingVariant

	const [currentStep, setCurrentStep] = useState(isAddingVariant || isEditingVariant ? 1 : 0)
	const visibleStepOffset = isVariantOnlyFlow ? 1 : 0
	const visibleSteps = isVariantOnlyFlow
		? steps.slice(visibleStepOffset)
		: isEditingProductOnly
			? steps.slice(0, 1)
			: steps
	const currentVisibleStep = currentStep - visibleStepOffset

	const form = useForm<ProductFormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: product?.name || variant?.product?.name || '',
			isActive: variant?.is_active || product?.is_active || variant?.product?.is_active || true,
			description: product?.description || variant?.product?.description || '',
			brand: product?.brand || variant?.product?.brand || '',
			categoryId: '',
			tags: product?.tags || variant?.product?.tags || [],
			sku: variant?.sku || '',
			barcode: variant?.barcode || '',
			attributes: variant?.attributes || [],
			basePrice: undefined, // TODO: implement pricing later
			locationOverrides: {},
		},
	})

	const submitLabel = useMemo(() => {
		if (isEditing && isEditingVariant) return 'Update Variant'
		if (isAddingVariant) return 'Create Variant'
		if (isEditing) return 'Update Product'
		return 'Create Product'
	}, [isEditing, isEditingVariant, isAddingVariant])

	// Step navigation functions
	const handleNext = async () => {
		// Validate current step before proceeding
		const isValid = await validateCurrentStep()
		const maxStep = isEditingProductOnly ? 0 : steps.length - 1
		if (isValid && currentStep < maxStep) {
			setCurrentStep(currentStep + 1)
		}
	}

	const handlePrevious = () => {
		const minStep = isVariantOnlyFlow ? 1 : 0
		if (currentStep > minStep) {
			setCurrentStep(currentStep - 1)
		}
	}

	const validateCurrentStep = async (): Promise<boolean> => {
		const currentStepId = steps[currentStep]?.id

		// Define validation rules for each step
		switch (currentStepId) {
			case 'product-info': {
				// Validate name field
				const nameValue = form.getValues('name')
				if (!nameValue?.trim()) {
					form.setError('name', { message: 'Product name is required.' })
					return false
				}
				return true
			}

			case 'variant-info': {
				// Validate SKU for new products and new variants
				if (!isEditing || isAddingVariant) {
					const skuValue = form.getValues('sku')
					if (!skuValue?.trim()) {
						form.setError('sku', { message: 'SKU is required.' })
						return false
					}
				}

				const attributes = form.getValues('attributes') || []
				const savedColor = attributes.find((attr) => attr.key === 'Color')?.value?.trim() || ''
				const savedSize = attributes.find((attr) => attr.key === 'Size')?.value?.trim() || ''
				const hasColorDraft = !!colorValue.trim() && colorValue.trim() !== savedColor
				const hasSizeDraft = !!sizeValue.trim() && sizeValue.trim() !== savedSize
				const hasOtherDraft = !!attributeKey.trim() || !!attributeValue.trim()

				if (hasColorDraft) {
					form.setError('colorDraftError', { message: 'Click Add/Update to save Color or clear the input.' })
				} else {
					form.clearErrors('colorDraftError')
				}

				if (hasSizeDraft) {
					form.setError('sizeDraftError', { message: 'Click Add/Update to save Size or clear the input.' })
				} else {
					form.clearErrors('sizeDraftError')
				}

				if (hasOtherDraft) {
					form.setError('otherDraftError', { message: 'Click + to save this attribute or clear the inputs.' })
				} else {
					form.clearErrors('otherDraftError')
				}

				if (hasColorDraft || hasSizeDraft || hasOtherDraft) {
					return false
				}

				return true
			}

			case 'availability':
				// No specific validation for availability step
				return true

			default:
				return true
		}
	}

	useEffect(() => {
		if (locations.error || categories?.error) {
			toast.error(locations.error?.message || categories?.error?.message)
		}
	}, [locations])

	// Auto-generate SKU for new products
	const generateSku = (
		name: string | undefined,
		brand: string | undefined,
		attributes: { key: string; value: string }[]
	) => {
		const colorAttr = attributes.find((attr) => attr.key === 'Color')?.value || ''
		const sizeAttr = attributes.find((attr) => attr.key === 'Size')?.value || ''

		const parts = [name || '', brand || '', colorAttr, sizeAttr].filter((part) => part.trim() !== '')
		return parts
			.join('-')
			.toLowerCase()
			.replace(/\s+/g, '-')
			.replace(/[^a-z0-9-]/g, '')
	}

	const filterCustomOverrides = (
		overrides: ProductFormData['locationOverrides'],
		basePrice: ProductFormData['basePrice']
	) => {
		const normalizedBasePrice = basePrice ?? 0
		const entries = Object.entries(overrides ?? {})
			.filter(([, value]) => value.price !== normalizedBasePrice)
			.map(([locationId, value]) => [
				locationId,
				{
					...value,
					useBasePrice: false,
				},
			])
		return entries.length > 0 ? Object.fromEntries(entries) : undefined
	}

	// Update color/size input values when attributes change
	useEffect(() => {
		const attributes = form.getValues('attributes') || []
		const colorAttr = attributes.find((attr) => attr.key === 'Color')
		const sizeAttr = attributes.find((attr) => attr.key === 'Size')

		setColorValue(colorAttr?.value || '')
		setSizeValue(sizeAttr?.value || '')
	}, [form.watch('attributes')])

	// Auto-generate SKU for create-product and add-variant until user edits SKU manually.
	const watchedName = useWatch({ control: form.control, name: 'name' })
	const watchedBrand = useWatch({ control: form.control, name: 'brand' })
	const watchedAttributes = useWatch({ control: form.control, name: 'attributes' })
	const watchedBasePrice = useWatch({ control: form.control, name: 'basePrice' })
	const previousBasePriceRef = useRef<number | undefined>(watchedBasePrice)

	useEffect(() => {
		if (!shouldAutoGenerateSku || skuWasManuallyEdited) return
		const generatedSku = generateSku(watchedName, watchedBrand, watchedAttributes || [])
		if (generatedSku) {
			form.setValue('sku', generatedSku, { shouldDirty: false })
		}
	}, [watchedName, watchedBrand, watchedAttributes, shouldAutoGenerateSku, skuWasManuallyEdited, form])

	useEffect(() => {
		const nextBasePrice = watchedBasePrice ?? 0
		const previousBasePrice = previousBasePriceRef.current ?? 0

		if (nextBasePrice === previousBasePrice) return

		const currentOverrides = form.getValues('locationOverrides') || {}
		let hasUpdates = false

		const nextOverrides = Object.fromEntries(
			Object.entries(currentOverrides).map(([locationId, value]) => {
				const currentPrice = value.price ?? 0
				if (currentPrice === previousBasePrice) {
					hasUpdates = true
					return [
						locationId,
						{
							...value,
							price: nextBasePrice,
							useBasePrice: true,
						},
					]
				}
				return [locationId, value]
			})
		)

		if (hasUpdates) {
			form.setValue('locationOverrides', nextOverrides)
		}

		previousBasePriceRef.current = watchedBasePrice
	}, [watchedBasePrice, form])

	const onSubmit = async (data: ProductFormData) => {
		const finalAttributes = data.attributes || []

		setIsSubmitting(true)

		let result:
			| ActionResponse<CreateProductOutput>
			| ActionResponse<GetProductOutput>
			| ActionResponse<GetVariantOutput>
			| undefined = undefined

		if (isEditingVariant && variant?.id && !!updateVariant) {
			// Update existing variant
			result = await updateVariant({
				orgId,
				variantId: variant.id,
				sku: data.sku,
				barcode: data.barcode,
				attributes: finalAttributes,
				isActive: data.isActive,
				basePrice: data.basePrice,
				locationOverrides: filterCustomOverrides(data.locationOverrides, data.basePrice),
				params: { includeFields: { productSlug: true } },
			})
		} else if (isAddingVariant && product && !!createVariant) {
			// Create new variant for existing product
			result = await createVariant({
				orgId,
				productId: product.id,
				sku: data.sku,
				barcode: data.barcode,
				attributes: finalAttributes,
				isActive: data.isActive,
				basePrice: data.basePrice,
				locationOverrides: filterCustomOverrides(data.locationOverrides, data.basePrice),
				params: { includeFields: { productSlug: true } },
			})
		} else if (product && !!updateBaseProduct) {
			// Update existing product
			result = await updateBaseProduct({
				orgId,
				productId: product.id,
				name: data.name,
				brand: data.brand,
				categoryId: data.categoryId || undefined,
				description: data.description,
				isActive: data.isActive,
				tags: data.tags,
			})
		} else if (createProduct) {
			// Create new product
			result = await createProduct({
				orgId,
				name: data.name,
				brand: data.brand,
				categoryId: data.categoryId || undefined,
				description: data.description,
				isActive: data.isActive,
				tags: data.tags,
				sku: data.sku,
				barcode: data.barcode,
				attributes: finalAttributes,
				basePrice: data.basePrice,
				locationOverrides: filterCustomOverrides(data.locationOverrides, data.basePrice),
			})
		}

		if (!result) return

		setIsSubmitting(false)
		if (!result.success) return toast.error(result.error.message)

		if (isEditing && isEditingVariant) {
			toast.success('Variant updated successfully!')
		} else if (isAddingVariant) {
			toast.success('Variant created successfully!')
		} else if (isEditing) {
			toast.success('Product updated successfully!')
		} else {
			toast.success('Product created successfully!')
		}
		const productSlug = 'slug' in result.data ? result.data.slug : result.data.productSlug
		if (productSlug) {
			router.push(`/orgs/${orgSlug}/products/${productSlug}`)
		} else {
			router.push(`/orgs/${orgSlug}/products`)
		}
	}

	const handleTagKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault()
			addTag()
		}
	}

	const addTag = () => {
		const trimmedTag = tagInput.trim()
		if (trimmedTag && !form.getValues('tags')?.includes(trimmedTag)) {
			const currentTags = form.getValues('tags') || []
			form.setValue('tags', [...currentTags, trimmedTag])
			setTagInput('')
		}
	}

	const removeTag = (tagToRemove: string) => {
		const currentTags = form.getValues('tags') || []
		form.setValue(
			'tags',
			currentTags.filter((tag) => tag !== tagToRemove)
		)
	}

	const upsertFixedAttribute = (
		key: 'Color' | 'Size',
		rawValue: string,
		clearDraft: React.Dispatch<React.SetStateAction<string>>,
		errorField: 'colorDraftError' | 'sizeDraftError'
	) => {
		const trimmedValue = rawValue.trim()
		if (!trimmedValue) return

		const currentAttributes = form.getValues('attributes') || []
		const existingIndex = currentAttributes.findIndex((attr) => attr.key === key)

		if (existingIndex >= 0) {
			const newAttributes = [...currentAttributes]
			newAttributes[existingIndex] = { key, value: trimmedValue }
			form.setValue('attributes', newAttributes)
		} else {
			form.setValue('attributes', [...currentAttributes, { key, value: trimmedValue }])
		}

		clearDraft('')
		form.clearErrors(errorField)
	}

	const addFixedAttribute = (key: 'Color' | 'Size') => {
		if (key === 'Color') {
			upsertFixedAttribute('Color', colorValue, setColorValue, 'colorDraftError')
			return
		}
		upsertFixedAttribute('Size', sizeValue, setSizeValue, 'sizeDraftError')
	}

	const addAttribute = () => {
		const trimmedKey = attributeKey.trim()
		const trimmedValue = attributeValue.trim()
		if (trimmedKey && trimmedValue) {
			const currentAttributes = form.getValues('attributes') || []
			form.setValue('attributes', [...currentAttributes, { key: trimmedKey, value: trimmedValue }])
			setAttributeKey('')
			setAttributeValue('')
			form.clearErrors('otherDraftError')
		}
	}

	const removeAttribute = (index: number) => {
		const currentAttributes = form.getValues('attributes') || []
		form.setValue(
			'attributes',
			currentAttributes.filter((_, i) => i !== index)
		)
	}

	return (
		<Card>
			<CardContent>
				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
					{/* Stepper */}
					<Stepper steps={visibleSteps} currentStep={currentVisibleStep} />

					{/* Step Content */}
					<StepContent>
						{/* Step 1: Product Information */}
						{steps[currentStep]?.id === 'product-info' && (
							<div className="space-y-6">
								<div className="grid gap-6">
									<Controller
										control={form.control}
										name="name"
										render={({ field, fieldState }) => (
											<Field data-invalid={!!fieldState.error}>
												<FieldLabel>Name *</FieldLabel>
												<Input placeholder="Enter product name" {...field} disabled={isEditingVariant} />
												<FieldError errors={[fieldState.error]} />
											</Field>
										)}
									/>

									<div className="grid grid-cols-12 gap-4">
										<Controller
											control={form.control}
											name="brand"
											render={({ field, fieldState }) => (
												<Field className="col-span-12 md:col-span-6" data-invalid={!!fieldState.error}>
													<FieldLabel>Brand</FieldLabel>
													<Input placeholder="Enter brand name" {...field} disabled={isEditingVariant} />
													<FieldError errors={[fieldState.error]} />
												</Field>
											)}
										/>

										<Controller
											control={form.control}
											name="categoryId"
											render={({ field, fieldState }) => (
												<Field className="col-span-12 md:col-span-6" data-invalid={!!fieldState.error}>
													<FieldLabel>Category</FieldLabel>
													<Select
														onValueChange={field.onChange}
														value={field.value ?? ''}
														disabled={isEditingVariant || categoriesData.length === 0}
													>
														<SelectTrigger aria-invalid={!!fieldState.error}>
															<SelectValue
																placeholder={
																	categoriesData.length === 0 ? 'No categories have been created.' : 'Select a category'
																}
															/>
														</SelectTrigger>
														<SelectContent>
															{categoriesData.map((category) => (
																<SelectItem key={category.id} value={category.id}>
																	{category.name}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
													{categoriesData.length === 0 && (
														<FieldDescription>No categories have been created.</FieldDescription>
													)}
													<FieldError errors={[fieldState.error]} />
												</Field>
											)}
										/>
									</div>
									<Controller
										control={form.control}
										name="isActive"
										render={({ field, fieldState }) => (
											<Field orientation="horizontal" data-invalid={!!fieldState.error}>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
													disabled={isEditingVariant}
													aria-invalid={!!fieldState.error}
												/>
												<div className="space-y-0.5">
													<FieldLabel className="text-sm font-medium">Active Product</FieldLabel>
													<FieldDescription className="text-xs">
														Make this product available for purchase
													</FieldDescription>
													<FieldError errors={[fieldState.error]} />
												</div>
											</Field>
										)}
									/>
									<Controller
										control={form.control}
										name="description"
										render={({ field, fieldState }) => (
											<Field data-invalid={!!fieldState.error}>
												<FieldLabel>Description</FieldLabel>
												<Textarea
													placeholder="Enter product description"
													className="resize-none"
													{...field}
													disabled={isEditingVariant}
												/>
												<FieldError errors={[fieldState.error]} />
											</Field>
										)}
									/>

									<Controller
										control={form.control}
										name="tags"
										render={({ field, fieldState }) => (
											<Field data-invalid={!!fieldState.error}>
												<FieldLabel>Tags</FieldLabel>
												<div className="space-y-2">
													<div className="flex gap-2">
														<Input
															placeholder="Add a tag (e.g., winter, man, holidays) and press Enter"
															value={tagInput}
															onChange={(e) => setTagInput(e.target.value)}
															onKeyDown={handleTagKeyDown}
															disabled={isEditingVariant}
															aria-invalid={!!fieldState.error}
														/>
														<Button type="button" variant="outline" onClick={addTag} disabled={isEditingVariant}>
															Add
														</Button>
													</div>
													{field.value && field.value.length > 0 && (
														<div className="flex flex-wrap gap-2">
															{field.value.map((tag) => (
																<Badge key={tag} variant="secondary" className="flex items-center gap-1">
																	{tag}
																	<button
																		type="button"
																		onClick={() => removeTag(tag)}
																		className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
																		disabled={isEditingVariant}
																	>
																		<X className="h-3 w-3" />
																	</button>
																</Badge>
															))}
														</div>
													)}
												</div>
												<FieldError errors={[fieldState.error]} />
											</Field>
										)}
									/>
								</div>
							</div>
						)}

						{/* Step 2: Variant Information */}
						{steps[currentStep]?.id === 'variant-info' && (
							<div className="space-y-6">
								<div className="grid gap-6">
									<div className="space-y-4">
										<Label className="text-sm font-medium">Attributes</Label>
										<div className="space-y-3">
											{/* Color Attribute */}
											{(() => {
												const attributes = form.watch('attributes') || []
												const hasColorAttr = attributes.some((attr) => attr.key === 'Color')
												const colorDraftFieldError = form.formState.errors.colorDraftError

												return (
													<Field data-invalid={!!colorDraftFieldError}>
														<div className="flex gap-2 items-center">
															<FieldLabel className="text-sm font-medium min-w-fit">Color:</FieldLabel>
															<Input
																placeholder="Enter color (e.g., Red, Blue, Green)"
																value={colorValue}
																aria-invalid={!!colorDraftFieldError}
																onChange={(e) => {
																	setColorValue(e.target.value)
																	form.clearErrors('colorDraftError')
																}}
																onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFixedAttribute('Color'))}
																className="flex-1"
															/>
															<Button
																type="button"
																variant="outline"
																onClick={() => addFixedAttribute('Color')}
																disabled={!colorValue.trim()}
															>
																{hasColorAttr ? 'Update' : 'Add'}
															</Button>
														</div>
														<FieldError errors={[colorDraftFieldError]} />
													</Field>
												)
											})()}

											{/* Size Attribute */}
											{(() => {
												const attributes = form.watch('attributes') || []
												const hasSizeAttr = attributes.some((attr) => attr.key === 'Size')
												const sizeDraftFieldError = form.formState.errors.sizeDraftError

												return (
													<Field data-invalid={!!sizeDraftFieldError}>
														<div className="flex gap-2 items-center">
															<FieldLabel className="text-sm font-medium min-w-fit">Size:</FieldLabel>
															<Input
																placeholder="Enter size (e.g., L, XL, 12, 14)"
																value={sizeValue}
																aria-invalid={!!sizeDraftFieldError}
																onChange={(e) => {
																	setSizeValue(e.target.value)
																	form.clearErrors('sizeDraftError')
																}}
																onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFixedAttribute('Size'))}
																className="flex-1"
															/>
															<Button
																type="button"
																variant="outline"
																onClick={() => addFixedAttribute('Size')}
																disabled={!sizeValue.trim()}
															>
																{hasSizeAttr ? 'Update' : 'Add'}
															</Button>
														</div>
														<FieldError errors={[sizeDraftFieldError]} />
													</Field>
												)
											})()}

											{/* Others */}
											{(() => {
												const otherDraftFieldError = form.formState.errors.otherDraftError

												return (
													<Field data-invalid={!!otherDraftFieldError}>
														<FieldLabel className="text-sm font-medium">Others:</FieldLabel>
														<div className="flex gap-2 items-end">
															<div className="w-3/12">
																<Label className="text-xs text-muted-foreground">Key</Label>
																<Input
																	placeholder="Attribute key (e.g., Material)"
																	value={attributeKey}
																	aria-invalid={!!otherDraftFieldError}
																	onChange={(e) => {
																		setAttributeKey(e.target.value)
																		form.clearErrors('otherDraftError')
																	}}
																	className="mt-1"
																/>
															</div>
															<div className="w-2/12">
																<Label className="text-xs text-muted-foreground">Value</Label>
																<Input
																	placeholder="Attribute value (e.g., Cotton)"
																	value={attributeValue}
																	aria-invalid={!!otherDraftFieldError}
																	onChange={(e) => {
																		setAttributeValue(e.target.value)
																		form.clearErrors('otherDraftError')
																	}}
																	onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAttribute())}
																	className="mt-1"
																/>
															</div>
															<Button type="button" variant="outline" onClick={addAttribute}>
																<Plus className="h-4 w-4" />
															</Button>
														</div>
														{otherDraftFieldError ? (
															<FieldError errors={[otherDraftFieldError]} />
														) : (
															<FieldDescription>Enter key/value and click + to save.</FieldDescription>
														)}
													</Field>
												)
											})()}
										</div>

										{form.watch('attributes') && form.watch('attributes')!.length > 0 && (
											<div className="flex flex-wrap gap-2">
												{form.watch('attributes')!.map((attr, index) => (
													<Badge key={index} variant="secondary" className="flex items-center gap-1">
														{attr.key}: {attr.value}
														<button
															type="button"
															onClick={() => removeAttribute(index)}
															className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
														>
															<X className="h-3 w-3" />
														</button>
													</Badge>
												))}
											</div>
										)}
									</div>

									<div className="grid grid-cols-2 gap-4 items-start">
										<Controller
											control={form.control}
											name="sku"
											render={({ field, fieldState }) => (
												<Field data-invalid={!!fieldState.error}>
													<FieldLabel>SKU{!isEditing ? ' *' : ''}</FieldLabel>
													<Input
														placeholder="Enter SKU"
														{...field}
														aria-invalid={!!fieldState.error}
														onChange={(e) => {
															setSkuWasManuallyEdited(true)
															field.onChange(e)
														}}
													/>
													<FieldDescription>
														Unique product identifier. Auto-generated from name-brand-color-size format, but can be
														edited manually.
													</FieldDescription>
													<FieldError errors={[fieldState.error]} />
												</Field>
											)}
										/>

										<Controller
											control={form.control}
											name="barcode"
											render={({ field, fieldState }) => (
												<Field data-invalid={!!fieldState.error}>
													<FieldLabel>Barcode</FieldLabel>
													<Input placeholder="Enter barcode" {...field} aria-invalid={!!fieldState.error} />
													<FieldDescription>Optional product barcode or UPC code</FieldDescription>
													<FieldError errors={[fieldState.error]} />
												</Field>
											)}
										/>
									</div>
								</div>
							</div>
						)}

						{/* Step 3: Availability & Pricing */}
						{steps[currentStep]?.id === 'availability' && (
							<div className="space-y-6">
								<Controller
									control={form.control}
									name="basePrice"
									render={({ field, fieldState }) => (
										<Field data-invalid={!!fieldState.error}>
											<FieldLabel>Base Price (USD)</FieldLabel>
											<Input
												type="number"
												step="0.01"
												min="0"
												placeholder="0.00"
												{...field}
												onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
												value={field.value || ''}
												aria-invalid={!!fieldState.error}
											/>
											<FieldDescription>This is the default price across all locations</FieldDescription>
											<FieldError errors={[fieldState.error]} />
										</Field>
									)}
								/>

								<div className="space-y-4">
									<div>
										<Label className="text-base">Locations</Label>
										<p className="text-sm text-muted-foreground">
											Select locations where this product will be available
										</p>
									</div>

									{/* Location Selector */}
									<Field>
										<FieldLabel>Add Location</FieldLabel>
										<Select
											value={selectedLocationId}
											onValueChange={(locationId) => {
												setSelectedLocationId(locationId)
												if (
													locationId &&
													!Object.keys(form.getValues('locationOverrides') || {}).includes(locationId)
												) {
													// Initialize location override with base price
													const currentOverrides = form.getValues('locationOverrides') || {}
													form.setValue('locationOverrides', {
														...currentOverrides,
														[locationId]: { price: form.getValues('basePrice') || 0, useBasePrice: true },
													})
													// Reset the select back to placeholder
													setSelectedLocationId('')
												}
											}}
											disabled={
												locationsData.filter(
													(location) => !Object.keys(form.watch('locationOverrides') || {}).includes(location.id)
												).length === 0
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select a location..." />
											</SelectTrigger>
											<SelectContent>
												{locationsData
													.filter(
														(location) => !Object.keys(form.watch('locationOverrides') || {}).includes(location.id)
													)
													.map((location) => (
														<SelectItem key={location.id} value={location.id}>
															{location.name} ({location.kind})
														</SelectItem>
													))}
											</SelectContent>
										</Select>
									</Field>

									{/* Selected locations with pricing configuration */}
									{Object.keys(form.watch('locationOverrides') || {}).length > 0 && (
										<div className="space-y-4">
											<div>
												<Label className="text-base">Selected Locations</Label>
												<p className="text-sm text-muted-foreground">Configure pricing for each selected location</p>
											</div>

											<div className="space-y-3">
												{Object.keys(form.watch('locationOverrides') || {}).map((locationId) => {
													const location = locationsData.find((l) => l.id === locationId)
													if (!location) return null

													const overrides = form.watch('locationOverrides') || {}
													const locationOverride = overrides[locationId] || {
														price: form.watch('basePrice') || 0,
														useBasePrice: true,
													}

													return (
														<div key={locationId} className="rounded-md border p-4">
															<div className="flex items-center justify-between mb-3">
																<div>
																	<h4 className="text-sm font-medium">{location.name}</h4>
																	<p className="text-xs text-muted-foreground">{location.kind}</p>
																</div>
																<Button
																	type="button"
																	variant="ghost"
																	size="sm"
																	onClick={() => {
																		// Remove location override
																		const currentOverrides = form.getValues('locationOverrides') || {}
																		const newOverrides = { ...currentOverrides }
																		delete newOverrides[locationId]
																		form.setValue('locationOverrides', newOverrides)
																	}}
																	className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
																>
																	<X className="h-3 w-3" />
																</Button>
															</div>

															<div className="space-y-3">
																<Field>
																	<FieldLabel className="text-sm">Location Price (USD)</FieldLabel>
																	<Input
																		type="number"
																		step="0.01"
																		min="0"
																		value={locationOverride.price}
																		onChange={(e) => {
																			const price = parseFloat(e.target.value) || 0
																			const basePrice = form.getValues('basePrice') || 0
																			const currentOverrides = form.getValues('locationOverrides') || {}
																			form.setValue('locationOverrides', {
																				...currentOverrides,
																				[locationId]: {
																					...locationOverride,
																					price,
																					useBasePrice: price === basePrice,
																				},
																			})
																		}}
																		placeholder="0.00"
																	/>
																</Field>
															</div>
														</div>
													)
												})}
											</div>
										</div>
									)}
								</div>
							</div>
						)}
					</StepContent>

					{/* Step Navigation */}
					<StepNavigation
						currentStep={currentVisibleStep}
						totalSteps={visibleSteps.length}
						onPrevious={handlePrevious}
						onNext={handleNext}
						onSubmit={form.handleSubmit(onSubmit)}
						isSubmitting={isSubmitting}
						hidePrevious={(isVariantOnlyFlow && currentStep === 1) || isEditingProductOnly}
						submitLabel={submitLabel}
					/>
				</form>
			</CardContent>
		</Card>
	)
}
