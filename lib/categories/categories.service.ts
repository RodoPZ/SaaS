// lib/categories/categories.service.ts
import { getCategoryByIdRawRepo, listCategoriesRawRepo, upsertCategoryRawRepo } from '@/lib/categories/categories.dal'
import {
	CreateCategoryOutputSchema,
	GetCategoryBySlugOutputSchema,
	ListCategoriesByOrgIdOutputSchema,
	UpsertCategoryInput,
} from '@/lib/categories/categories.dtos'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { BadRequestError, ERROR_CODES, NotFoundError } from '@/lib/shared/errors'
import { ForbiddenError } from '@casl/ability'
import type { PostgrestError } from '@supabase/supabase-js'
import { OrganizationId } from '../organizations/organizations.dtos'

export async function listCategoriesService(orgId: OrganizationId) {
	const ability = await getAbilityFor(orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'category')

	const rawCategories = await listCategoriesRawRepo(orgId)

	// Transform raw database structure to business objects
	const mappedCategories = rawCategories.map((category) => ({
		id: category.id,
		name: category.name,
		slug: category.slug,
		parentId: category.parent_id,
		description: category.description,
		isActive: category.is_active,
		sortOrder: category.sort_order,
	}))

	// Validate output against DTO to guarantee shape
	return ListCategoriesByOrgIdOutputSchema.parse(mappedCategories)
}

export async function getCategoryByIdService(orgId: OrganizationId, categoryId: string) {
	const ability = await getAbilityFor(orgId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'category')

	const rawCategory = await getCategoryByIdRawRepo(orgId, categoryId)

	if (!rawCategory) throw new NotFoundError()

	// Transform raw database structure to business objects
	const mappedCategory = {
		id: rawCategory.id,
		name: rawCategory.name,
		slug: rawCategory.slug,
		parentId: rawCategory.parent_id,
		description: rawCategory.description,
		isActive: rawCategory.is_active,
		sortOrder: rawCategory.sort_order,
	}

	// Validate output against DTO to guarantee shape
	return GetCategoryBySlugOutputSchema.parse(mappedCategory)
}

export async function upsertCategoryService(input: UpsertCategoryInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'category')

	try {
		const categoryData = await upsertCategoryRawRepo({
			categoryId: input.categoryId,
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

			if (rpcError.code === 'NF001') {
				throw new BadRequestError('Category not found', ERROR_CODES.CATEGORY_NOT_FOUND)
			}

			if (rpcError.code === 'CF001') {
				throw new BadRequestError('Parent category not found', ERROR_CODES.CATEGORY_PARENT_NOT_FOUND)
			}

			if (rpcError.code === 'CF002') {
				throw new BadRequestError('Maximum category depth exceeded', ERROR_CODES.CATEGORY_DEPTH_EXCEEDED)
			}

			if (rpcError.code === 'CF003') {
				throw new BadRequestError('Category with same slug already exists', ERROR_CODES.CATEGORY_SLUG_EXISTS)
			}

			if (rpcError.code === 'CF004') {
				throw new BadRequestError('Circular reference detected', ERROR_CODES.CATEGORY_CIRCULAR_REFERENCE)
			}

			if (rpcError.code === 'CF005') {
				throw new BadRequestError('Cannot set category as its own parent', ERROR_CODES.CATEGORY_SELF_REFERENCE)
			}

			if (rpcError.code === 'CF006') {
				throw new BadRequestError('Category name is required', ERROR_CODES.CATEGORY_NAME_REQUIRED)
			}

			if (rpcError.code === 'CF007') {
				throw new BadRequestError('Category slug is invalid', ERROR_CODES.CATEGORY_SLUG_INVALID)
			}

			if (rpcError.code === 'CF009') {
				throw new BadRequestError('Category with same name already exists', ERROR_CODES.CATEGORY_NAME_EXISTS)
			}

			if (rpcError.code === 'CF010') {
				throw new BadRequestError('Category unique constraint violation', ERROR_CODES.CATEGORY_UNIQUE_VIOLATION)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}
}
