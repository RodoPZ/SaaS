'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ActionResponse } from '@/lib/actions/response'
import {
	CreateLocationInput,
	CreateLocationOutput,
	LOCATION_KINDS,
	LocationOut,
	UpdateLocationInput,
	UpdateLocationOutput,
} from '@/lib/dtos/locations'
import { toast } from 'sonner'

const formSchema = z.object({
	name: z.string().min(1, {
		message: 'Location name is required.',
	}),
	kind: z.enum(LOCATION_KINDS),
	code: z.string().optional(),
})

type LocationFormData = z.infer<typeof formSchema>

interface LocationFormProps {
	orgId: string
	orgSlug: string
	location?: LocationOut // If provided, it's edit mode; if not, it's create mode
	createLocation?: (locationData: CreateLocationInput) => Promise<ActionResponse<CreateLocationOutput>>
	updateLocation?: (locationData: UpdateLocationInput) => Promise<ActionResponse<UpdateLocationOutput>>
}

export function LocationForm({ orgId, orgSlug, location, createLocation, updateLocation }: LocationFormProps) {
	const router = useRouter()
	const isNewRecord = !location

	// Get user's timezone
	const getUserTimezone = () => {
		try {
			return Intl.DateTimeFormat().resolvedOptions().timeZone
		} catch (_error) {
			return 'America/Mexico_City' // Default fallback
		}
	}

	const form = useForm<LocationFormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: location?.name || '',
			kind: location?.kind || undefined,
			code: location?.code || '',
		},
	})

	async function handleSubmit(values: LocationFormData) {
		const locationData = {
			name: values.name,
			kind: values.kind,
			timezone: getUserTimezone(),
			...(values.code && { code: values.code }),
		}

		let result
		if (isNewRecord && createLocation) {
			// Create mode
			result = await createLocation({
				orgId,
				...locationData,
			})
		} else if (updateLocation && location) {
			// Edit mode
			result = await updateLocation({
				locationId: location.id,
				...locationData,
			})
		}

		if (!result) return
		if (result.error) {
			toast.error(`Error: ${result.status} - ${result.status === 500 ? 'Internal Server Error' : result.error.message}`)
			return
		}

		// Redirect to the location's page using its slug directly
		router.push(`/orgs/${orgSlug}/locations/${result.data.slug}`)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>{isNewRecord ? 'Add New Location' : 'Edit Location'}</CardTitle>
				<CardDescription>
					{isNewRecord
						? 'Create a new location for your organization. Fill in the details below.'
						: 'Update the location details below.'}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Location Name</FormLabel>
									<FormControl>
										<Input placeholder="e.g. Main Store, Warehouse A" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="kind"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Location Type</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select a location type" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{LOCATION_KINDS.map((kind) => (
												<SelectItem key={kind} value={kind}>
													{kind.charAt(0) + kind.slice(1).toLowerCase()}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="code"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Location Code (Optional)</FormLabel>
									<FormControl>
										<Input placeholder="e.g. LOC001, STORE-01" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-end space-x-4">
							<Button type="button" variant="outline" onClick={() => router.back()}>
								Cancel
							</Button>
							<Button type="submit" disabled={form.formState.isSubmitting}>
								{form.formState.isSubmitting
									? `${isNewRecord ? 'Creating...' : 'Updating...'}`
									: `${isNewRecord ? 'Create' : 'Update'} Location`}
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	)
}
