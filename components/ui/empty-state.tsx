import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { ReactNode } from 'react'

interface EmptyStateProps {
	title: string
	subtitle: string | ReactNode
}

export function EmptyState({ title, subtitle }: EmptyStateProps) {
	return (
		<Empty>
			<EmptyHeader>
				<EmptyTitle>{title}</EmptyTitle>
				<EmptyDescription>{subtitle}</EmptyDescription>
			</EmptyHeader>
		</Empty>
	)
}
