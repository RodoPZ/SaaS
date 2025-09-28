'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createLocation } from '../actions'

const formSchema = z.object({
	name: z.string().min(1, {
		message: 'Location name is required.',
	}),
	kind: z.enum(['STORE', 'WAREHOUSE', 'OFFICE', 'KIOSK']),
	code: z.string().optional(),
})

export function AddLocationForm() {
	const router = useRouter()
	const params = useParams()
	const orgSlug = params.orgSlug as string

	// Get user's timezone
	const getUserTimezone = () => {
		try {
			return Intl.DateTimeFormat().resolvedOptions().timeZone
		} catch (_error) {
			return 'America/Mexico_City' // Default fallback
		}
	}

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: '',
			kind: undefined,
			code: '',
		},
	})

	async function onSubmit(values: z.infer<typeof formSchema>) {
		try {
			await createLocation({
				orgSlug,
				name: values.name,
				kind: values.kind,
				timezone: getUserTimezone(),
				...(values.code && { code: values.code }),
			})

			// Redirect back to locations list
			router.push(`/orgs/${orgSlug}/locations`)
		} catch (error) {
			console.error('Error creating location:', error)
			alert('Failed to create location. Please try again.')
		}
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center space-x-2">
				<Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
					← Back
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Add New Location</CardTitle>
					<CardDescription>Create a new location for your organization. Fill in the details below.</CardDescription>
				</CardHeader>
				<CardContent>
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
										<Select onValueChange={field.onChange} defaultValue={field.value}>
											<FormControl>
												<SelectTrigger>
													<SelectValue placeholder="Select a location type" />
												</SelectTrigger>
											</FormControl>
											<SelectContent>
												<SelectItem value="STORE">Store</SelectItem>
												<SelectItem value="WAREHOUSE">Warehouse</SelectItem>
												<SelectItem value="OFFICE">Office</SelectItem>
												<SelectItem value="KIOSK">Kiosk</SelectItem>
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
									{form.formState.isSubmitting ? 'Creating...' : 'Create Location'}
								</Button>
							</div>
						</form>
					</Form>
				</CardContent>
			</Card>
		</div>
	)
}
