import { CategoriesTableRow } from '@/components/products/categories-table-row'
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CategoryOut, ListCategoriesByOrgIdOutput } from '@/lib/categories/categories.dtos'

export function CategoriesTable({
	categories,
	onEdit,
}: {
	categories: ListCategoriesByOrgIdOutput
	onEdit?: (category: CategoryOut) => void
}) {
	return (
		<Table>
			<TableCaption>A list of all categories.</TableCaption>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Description</TableHead>
					<TableHead>Status</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{categories.map((category) => (
					<CategoriesTableRow key={category.id} category={category} onEdit={onEdit} />
				))}
			</TableBody>
		</Table>
	)
}
