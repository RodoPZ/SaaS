// lib/categories/categories.dal.ts
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'

export type CategoryRow = Database['public']['Tables']['product_categories']['Row']

export type CreateCategoryRawRepoInput = {
	orgId: string
	name: string
	parentId?: string
	description?: string
	isActive?: boolean
	sortOrder?: number
}

export async function createCategoryRawRepo(input: CreateCategoryRawRepoInput): Promise<CategoryRow> {
	const supabase = await createClient()

	const { data: category, error: categoryError } = await supabase.rpc('create_category', {
		p_org_party_id: input.orgId,
		p_name: input.name,
		p_parent_id: input.parentId ?? null,
		p_description: input.description ?? null,
		p_is_active: input.isActive ?? true,
		p_sort_order: input.sortOrder ?? 0,
	})

	if (categoryError) throw categoryError
	if (!category) throw new Error('RPC returned null')

	return category as unknown as CategoryRow
}
