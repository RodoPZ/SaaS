// app/orgs/[orgSlug]/products/config/categories/actions.ts
'use server'

import { CreateCategoryInputSchema, CreateCategoryOutput } from '@/lib/categories/categories.dtos'
import { createCategoryService } from '@/lib/categories/categories.service'
import { runAction } from '@/lib/shared/actions/actionWrapper'

export async function createCategoryAction(categoryData: unknown) {
	return runAction<CreateCategoryOutput, typeof CreateCategoryInputSchema>(
		CreateCategoryInputSchema,
		categoryData,
		(parsedCategoryData) => createCategoryService(parsedCategoryData)
	)
}
