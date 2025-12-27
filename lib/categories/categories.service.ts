// lib/categories/categories.service.ts
import { createCategoryRawRepo } from '@/lib/categories/categories.dal'
import { CreateCategoryInput, CreateCategoryOutputSchema } from '@/lib/categories/categories.dtos'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { BadRequestError, ERROR_CODES } from '@/lib/shared/errors'
import { ForbiddenError } from '@casl/ability'
import type { PostgrestError } from '@supabase/supabase-js'

export async function createCategoryService(input: CreateCategoryInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'category')

	try {
		const categoryData = await createCategoryRawRepo({
			orgId: input.orgId,
			name: input.name,
			parentId: input.parentId,
			description: input.description,
			isActive: input.isActive,
			sortOrder: input.sortOrder,
		})

		// Transform raw database structure to business objects
		const mapped = {
			id: categoryData.id,
			name: categoryData.name,
			slug: categoryData.slug,
			parentId: categoryData.parent_id,
			description: categoryData.description,
			isActive: categoryData.is_active,
			sortOrder: categoryData.sort_order,
		}

		// Validate output against DTO to guarantee shape
		return CreateCategoryOutputSchema.parse(mapped)
	} catch (error) {
		// Inline mapping — used once, stays here
		if (typeof error === 'object' && error !== null && 'code' in error) {
			const rpcError = error as PostgrestError

			if (rpcError.code === '23505') {
				throw new BadRequestError('Category with same name already exists', ERROR_CODES.DUPLICATED_RESOURCE)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}
}
