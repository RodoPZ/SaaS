// lib/categories/categories.dal.ts
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'
import { OrganizationId } from '../organizations/organizations.dtos'

export type CategoryRow = Database['public']['Tables']['product_categories']['Row']

export async function listCategoriesRawRepo(orgId: OrganizationId): Promise<CategoryRow[]> {
	const supabase = await createClient()

	const { data: categories, error: categoriesError } = await supabase
		.from('product_categories')
		.select('*')
		.eq('organization_party_id', orgId)
		.order('sort_order', { ascending: true })
		.order('name', { ascending: true })

	if (categoriesError) throw categoriesError

	return categories ?? []
}

export type UpsertCategoryRawRepoInput = {
	categoryId?: string
	orgId: string
	name: string
	parentId?: string
	description?: string
	isActive?: boolean
	sortOrder?: number
}

export async function upsertCategoryRawRepo(input: UpsertCategoryRawRepoInput): Promise<CategoryRow> {
	const supabase = await createClient()

	const { data: category, error: categoryError } = await supabase.rpc('upsert_category', {
		p_org_party_id: input.orgId,
		p_name: input.name,
		p_parent_id: input.parentId ?? null,
		p_description: input.description ?? null,
		p_is_active: input.isActive ?? true,
		p_sort_order: input.sortOrder ?? 0,
		p_category_id: input.categoryId ?? null,
	})

	if (categoryError) throw categoryError
	if (!category) throw new Error('RPC returned null')

	return category as unknown as CategoryRow
}

export async function getCategoryByIdRawRepo(orgId: OrganizationId, categoryId: string): Promise<CategoryRow | null> {
	const supabase = await createClient()

	const { data: category, error: categoryError } = await supabase
		.from('product_categories')
		.select('*')
		.eq('organization_party_id', orgId)
		.eq('id', categoryId)
		.single()

	if (categoryError) throw categoryError
	return category ?? null
}
