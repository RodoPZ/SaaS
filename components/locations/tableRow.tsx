'use client'
import { LocationOut } from '@/lib/dtos/locations'
import { MapPin } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '../ui/button'
import { TableCell, TableRow } from '../ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

export function LocationsTableRow({ location }: { location: LocationOut }) {
	const router = useRouter()

	return (
		<TableRow
			key={location.slug}
			onClick={() => {
				router.push(`./locations/${location.slug}`)
			}}
			className="cursor-pointer hover:bg-muted/50"
		>
			<TableCell className="font-medium">{location.name}</TableCell>
			<TableCell className="capitalize">{location.kind.toLowerCase()}</TableCell>
			<TableCell>{location.code || '-'}</TableCell>
			<TableCell className="flex gap-2">
				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							variant="secondary"
							size="icon"
							className="size-8 hover:bg-gray-200 cursor-pointer"
							onClick={(e) => {
								e.stopPropagation()
								router.push(`./users/${location.slug}/permissions`)
							}}
						>
							<MapPin className="size-4" />
						</Button>
					</TooltipTrigger>
					<TooltipContent>
						<p>View Location</p>
					</TooltipContent>
				</Tooltip>
			</TableCell>
		</TableRow>
	)
}
