'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { LocationOut } from '@/lib/dtos/locations'
import { Edit, Trash2 } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'

// ------- Dummy data (replace with real fetch) -------
const ALL_SLUGS = [
	'users.read',
	'users.write',
	'products.read',
	'products.write',
	'orders.read',
	'orders.write',
	'inventory.read',
	'inventory.write',
] as const

// ----------------------------------------------------

const toResources = (slugs: readonly string[]) => Array.from(new Set(slugs.map((s) => s.split('.')[0]))).sort()

export function PermissionsUI({ locations }: { locations: LocationOut[] }) {
	const search = useSearchParams()

	// Check if we're viewing a specific location or the list
	const locationSlug = search.get('location')

	// If no locationSlug, show list view
	if (!locationSlug) {
		return <LocationsList locations={locations} />
	}

	// If locationSlug exists, show permissions for that location
	return <LocationPermissions locationSlug={locationSlug} locations={locations} />
}

function LocationsList({ locations }: { locations: LocationOut[] }) {
	const router = useRouter()
	const pathname = usePathname()

	const editLocation = (locationSlug: string) => {
		router.push(`${pathname}?location=${locationSlug}`)
	}

	const clearPermissions = (locationSlug: string, locationName: string) => {
		alert(`⚠️ WARNING: This will remove ALL permissions for ${locationName}!\n\nThis action cannot be undone.`)
	}

	return (
		<div className="space-y-6 p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Location Permissions</h1>
					<p className="text-sm text-muted-foreground">Manage permissions for each location individually.</p>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Locations</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Location Name</TableHead>
								<TableHead>Type</TableHead>
								<TableHead className="w-[120px] text-center">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{locations.map((loc) => (
								<TableRow key={loc.id}>
									<TableCell className="font-medium">{loc.name}</TableCell>
									<TableCell className="text-muted-foreground capitalize">{loc.kind.toLowerCase()}</TableCell>
									<TableCell className="text-center">
										<div className="flex items-center justify-center gap-1">
											<Button variant="ghost" size="sm" onClick={() => editLocation(loc.slug)} className="h-8 w-8 p-0">
												<Edit className="h-4 w-4" />
												<span className="sr-only">Edit permissions for {loc.name}</span>
											</Button>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => clearPermissions(loc.slug, loc.name)}
												className="h-8 w-8 p-0 text-destructive hover:text-destructive"
											>
												<Trash2 className="h-4 w-4" />
												<span className="sr-only">Clear all permissions for {loc.name}</span>
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	)
}

function LocationPermissions({ locationSlug, locations }: { locationSlug: string; locations: LocationOut[] }) {
	const router = useRouter()
	const pathname = usePathname()

	const resources = useMemo(() => toResources(ALL_SLUGS), [])

	// selection state - start empty, will be populated from user permissions later
	const [selected, setSelected] = useState<Set<string>>(new Set())
	const [preset, setPreset] = useState<string>('custom')

	// Preset is only set explicitly by user via dropdown, not auto-detected

	const applyPreset = (newPreset: string) => {
		if (newPreset === 'read-only') {
			const readOnlyPermissions = resources.map((res) => `${res}.read`)
			setSelected(new Set(readOnlyPermissions))
		} else if (newPreset === 'all') {
			const allPermissions = resources.flatMap((res) => [`${res}.read`, `${res}.write`])
			setSelected(new Set(allPermissions))
		}
		// 'custom' doesn't change anything, just allows manual selection
		setPreset(newPreset)
	}

	const toggle = (slug: string) => {
		setSelected((prev) => {
			const next = new Set(prev)
			if (next.has(slug)) {
				next.delete(slug)
			} else {
				next.add(slug)
			}
			return next
		})
	}

	const isReadChecked = (res: string) => selected.has(`${res}.read`)
	const isWriteChecked = (res: string) => selected.has(`${res}.write`)

	const toggleAllRead = () => {
		const allReadSlugs = resources.map((res) => `${res}.read`)
		const allReadSelected = allReadSlugs.every((slug) => selected.has(slug))

		setSelected((prev) => {
			const next = new Set(prev)
			if (allReadSelected) {
				// Uncheck all read permissions
				allReadSlugs.forEach((slug) => next.delete(slug))
			} else {
				// Check all read permissions
				allReadSlugs.forEach((slug) => next.add(slug))
			}
			return next
		})
	}

	const toggleAllWrite = () => {
		const allWriteSlugs = resources.map((res) => `${res}.write`)
		const allWriteSelected = allWriteSlugs.every((slug) => selected.has(slug))

		setSelected((prev) => {
			const next = new Set(prev)
			if (allWriteSelected) {
				// Uncheck all write permissions
				allWriteSlugs.forEach((slug) => next.delete(slug))
			} else {
				// Check all write permissions
				allWriteSlugs.forEach((slug) => next.add(slug))
			}
			return next
		})
	}

	const allReadChecked = resources.every((res) => selected.has(`${res}.read`))
	const someReadChecked = resources.some((res) => selected.has(`${res}.read`))
	const allWriteChecked = resources.every((res) => selected.has(`${res}.write`))
	const someWriteChecked = resources.some((res) => selected.has(`${res}.write`))

	const onSave = async () => {
		// Replace with a server action or route handler
		const payload = {
			slugs: Array.from(selected),
			scope: 'SINGLE_LOCATION',
			locationSlug: locationSlug,
		}

		alert(`Saving...\n${JSON.stringify(payload, null, 2)}`)
	}

	const goBack = () => {
		router.push(pathname)
	}

	const locationName = locations.find((loc) => loc.slug === locationSlug)?.name || 'Unknown Location'

	return (
		<div className="space-y-6 p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<div className="flex items-center gap-2 mb-2">
						<Button variant="ghost" size="sm" onClick={goBack} className="h-8 w-8 p-0">
							←
						</Button>
						<h1 className="text-2xl font-semibold tracking-tight">Permissions</h1>
					</div>
					<p className="text-sm text-muted-foreground">Managing permissions for {locationName}</p>
				</div>
				<Button onClick={onSave}>Save</Button>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="text-base">Read / Write Permissions</CardTitle>
						<div className="flex items-center gap-2">
							<span className="text-sm text-muted-foreground">Preset:</span>
							<Select value={preset} onValueChange={applyPreset}>
								<SelectTrigger className="w-[140px]">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="read-only">Read Only</SelectItem>
									<SelectItem value="all">All</SelectItem>
									<SelectItem value="custom">Custom</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Resource</TableHead>
								<TableHead className="w-[50%]">Description</TableHead>
								<TableHead className="w-[120px] text-center">
									<div className="flex items-center justify-center gap-2">
										Read
										<input
											type="checkbox"
											checked={allReadChecked}
											ref={(el) => {
												if (el) el.indeterminate = !allReadChecked && someReadChecked
											}}
											onChange={toggleAllRead}
											disabled={preset !== 'custom'}
											aria-label="Toggle all read permissions"
											className="h-4 w-4 rounded border border-input"
										/>
									</div>
								</TableHead>
								<TableHead className="w-[120px] text-center">
									<div className="flex items-center justify-center gap-2">
										Write
										<input
											type="checkbox"
											checked={allWriteChecked}
											ref={(el) => {
												if (el) el.indeterminate = !allWriteChecked && someWriteChecked
											}}
											onChange={toggleAllWrite}
											disabled={preset !== 'custom'}
											aria-label="Toggle all write permissions"
											className="h-4 w-4 rounded border border-input"
										/>
									</div>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{resources.map((res) => {
								const readSlug = `${res}.read`
								const writeSlug = `${res}.write`
								return (
									<TableRow key={res}>
										<TableCell className="font-medium capitalize">{res}</TableCell>
										<TableCell className="text-muted-foreground">
											{/* Replace with i18n lookup like t(`permissions.${res}.desc`) */}
											{res === 'users' && 'View or edit members'}
											{res === 'products' && 'View or edit product catalog'}
											{res === 'orders' && 'View or edit orders'}
											{res === 'inventory' && 'View or adjust inventory'}
										</TableCell>
										<TableCell className="text-center">
											<Checkbox
												checked={isReadChecked(res)}
												onCheckedChange={() => toggle(readSlug)}
												disabled={preset !== 'custom'}
												aria-label={`${res} read`}
											/>
										</TableCell>
										<TableCell className="text-center">
											<Checkbox
												checked={isWriteChecked(res)}
												onCheckedChange={() => toggle(writeSlug)}
												disabled={preset !== 'custom'}
												aria-label={`${res} write`}
											/>
										</TableCell>
									</TableRow>
								)
							})}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	)
}
