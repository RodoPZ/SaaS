// app/orgs/[orgSlug]/products/actions.ts
'use server'

import {
	CreateProductInputSchema,
	CreateProductOutput,
	CreateVariantInputSchema,
	CreateVariantOutput,
	GetProductInputSchema,
	GetProductOutput,
	GetVariantInputSchema,
	GetVariantOutput,
	ListProductsInputSchema,
	ListProductsOutput,
	UpdateBaseProductInputSchema,
	UpdateBaseProductOutput,
	UpdateVariantInputSchema,
	UpdateVariantOutput,
} from '@/lib/products/products.dtos'
import {
	createProductService,
	createVariantService,
	getProductService,
	getVariantService,
	listProductsService,
	updateBaseProductService,
	updateVariantService,
} from '@/lib/products/products.service'
import { runAction } from '@/lib/shared/actions/actionWrapper'

export async function listProductsAction(input: unknown) {
	return runAction<ListProductsOutput, typeof ListProductsInputSchema>(ListProductsInputSchema, input, (parsedInput) =>
		listProductsService(parsedInput)
	)
}

export async function getProductAction(input: unknown) {
	return runAction<GetProductOutput, typeof GetProductInputSchema>(GetProductInputSchema, input, (parsedInput) =>
		getProductService(parsedInput)
	)
}

export async function getVariantAction(input: unknown) {
	return runAction<GetVariantOutput, typeof GetVariantInputSchema>(GetVariantInputSchema, input, (parsedInput) =>
		getVariantService(parsedInput)
	)
}

export async function createProductAction(productData: unknown) {
	return runAction<CreateProductOutput, typeof CreateProductInputSchema>(
		CreateProductInputSchema,
		productData,
		(parsedProductData) => createProductService(parsedProductData)
	)
}

export async function createVariantAction(variantData: unknown) {
	return runAction<CreateVariantOutput, typeof CreateVariantInputSchema>(
		CreateVariantInputSchema,
		variantData,
		(parsedVariantData) => createVariantService(parsedVariantData)
	)
}

export async function updateBaseProductAction(productData: unknown) {
	return runAction<UpdateBaseProductOutput, typeof UpdateBaseProductInputSchema>(
		UpdateBaseProductInputSchema,
		productData,
		(parsedProductData) => updateBaseProductService(parsedProductData)
	)
}

export async function updateVariantAction(variantData: unknown) {
	return runAction<UpdateVariantOutput, typeof UpdateVariantInputSchema>(
		UpdateVariantInputSchema,
		variantData,
		(parsedVariantData) => updateVariantService(parsedVariantData)
	)
}
