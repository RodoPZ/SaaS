// app/orgs/[orgSlug]/products/config/categories/actions.ts
'use server'

import {
	CreateCategoryOutput,
	ListCategoriesByOrgIdOutput,
	UpsertCategoryInputSchema,
} from '@/lib/categories/categories.dtos'
import { listCategoriesService, upsertCategoryService } from '@/lib/categories/categories.service'
import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { runAction } from '@/lib/shared/actions/actionWrapper'

export async function listCategoriesAction(orgId: unknown) {
	return runAction<ListCategoriesByOrgIdOutput, typeof OrganizationIdSchema>(
		OrganizationIdSchema,
		orgId,
		(parsedOrgId) => listCategoriesService(parsedOrgId)
	)
}

export async function upsertCategoryAction(categoryData: unknown) {
	return runAction<CreateCategoryOutput, typeof UpsertCategoryInputSchema>(
		UpsertCategoryInputSchema,
		categoryData,
		(parsedCategoryData) => upsertCategoryService(parsedCategoryData)
	)
}
