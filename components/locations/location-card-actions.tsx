'use client'

import { deleteLocationAction } from '@/app/orgs/[orgSlug]/locations/actions'
import { Trash2 } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { CardAction } from '../ui/card'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '../ui/dialog'

interface LocationCardActionsProps {
	locationId: string
}

export function LocationCardActions({ locationId }: LocationCardActionsProps) {
	const router = useRouter()
	const pathname = usePathname()
	const [isDeleting, setIsDeleting] = useState(false)
	const [isDialogOpen, setIsDialogOpen] = useState(false)

	const handleDelete = async () => {
		setIsDeleting(true)
		const result = await deleteLocationAction(locationId)
		if (result.error) {
			return toast.error(result.error.message)
		}
		router.push(pathname.replace(/\/[^/]+$/, ''))
		setIsDeleting(false)
		setIsDialogOpen(false)
		toast.success('Location deleted successfully')
	}

	return (
		<CardAction className="flex gap-2">
			<Button
				variant="outline"
				onClick={() => {
					router.push(`${pathname}/edit`)
				}}
			>
				Edit
			</Button>
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogTrigger asChild>
					<Button variant="destructive" disabled={isDeleting}>
						<Trash2 className="h-4 w-4 mr-2" />
						{isDeleting ? 'Deleting...' : 'Delete'}
					</Button>
				</DialogTrigger>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete Location</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete this location? This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsDialogOpen(false)}>
							Cancel
						</Button>
						<Button variant="destructive" onClick={handleDelete}>
							Delete
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</CardAction>
	)
}
