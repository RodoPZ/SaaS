'use client'
import { CategoryOut } from '@/lib/categories/categories.dtos'
import { useRouter, useParams } from 'next/navigation'
import { TableCell, TableRow } from '../ui/table'

export function CategoriesTableRow({
	category,
	onEdit,
}: {
	category: CategoryOut
	onEdit?: (category: CategoryOut) => void
}) {
	const router = useRouter()
	const { orgSlug } = useParams() as { orgSlug: string }

	const handleRowClick = () => {
		if (onEdit) {
			onEdit(category)
			return
		}
		router.push(`/orgs/${orgSlug}/products/config/categories/${category.slug}`)
	}

	return (
		<TableRow
			className="cursor-pointer hover:bg-muted/50"
			onClick={handleRowClick}
		>
			<TableCell className="font-medium">{category.name}</TableCell>
			<TableCell className="max-w-xs truncate">{category.description || '-'}</TableCell>
			<TableCell>
				<span
					className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
						category.isActive
							? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
							: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
					}`}
				>
					{category.isActive ? 'Active' : 'Inactive'}
				</span>
			</TableCell>
		</TableRow>
	)
}
