import { LocationCardActions } from '@/components/locations/location-card-actions'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveLocationIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { notFound } from 'next/navigation'
import { showLocationAction } from '../actions'

export default async function LocationPage({ params }: { params: Promise<{ orgSlug: string; locationSlug: string }> }) {
	const ability = await getAbilityFor()

	const { locationSlug } = await params

	// Resolve location slug to location ID on server side
	const locationId = await resolveLocationIdBySlug(locationSlug)

	ForbiddenError.from(ability).throwUnlessCan('read', 'location', locationId)

	// Fetch the location data
	const location = await showLocationAction(locationId)

	if (location.error) {
		if (location.error.code === ERROR_CODES.NOT_FOUND) {
			return notFound()
		}
		throw new Error(location.error.message)
	}

	const locationData = location.data

	return (
		<Card>
			<CardHeader>
				<div className="flex items-start justify-between">
					<div>
						<CardTitle>
							<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{locationData.name}</h2>
						</CardTitle>
						<CardDescription>
							<p className="text-lg">Location details and information.</p>
						</CardDescription>
					</div>
					<LocationCardActions locationId={locationId} />
				</div>
			</CardHeader>
			<CardContent className="grid grid-cols-[100px_auto_1fr] grid-rows-5 gap-2 items-center min-h-16">
				{/* Labels column - explicit positioning */}
				<div className="col-start-1 row-start-1 text-right font-medium">Type</div>
				<div className="col-start-1 row-start-2 text-right font-medium">Code</div>
				<div className="col-start-1 row-start-3 text-right font-medium">Timezone</div>
				<div className="col-start-1 row-start-4 text-right font-medium">Public</div>
				<div className="col-start-1 row-start-5 text-right font-medium">ID</div>
				{/* Separator column - spans all rows */}
				<div className="col-start-2 row-start-1 row-span-5 flex items-center justify-center">
					<Separator
						orientation="vertical"
						className="mr-2 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-0.5"
					/>
				</div>
				{/* Values column - explicit positioning */}
				<div className="col-start-3 row-start-1 text-left capitalize">{locationData.kind.toLowerCase()}</div>
				<div className="col-start-3 row-start-2 text-left">{locationData.code || '-'}</div>
				<div className="col-start-3 row-start-3 text-left">{locationData.timezone || 'Not set'}</div>
				<div className="col-start-3 row-start-4 text-left">{locationData.is_public ? 'Yes' : 'No'}</div>
				<div className="col-start-3 row-start-5 text-left">{locationData.id}</div>
			</CardContent>
			<CardFooter className="flex justify-center"></CardFooter>
		</Card>
	)
}
