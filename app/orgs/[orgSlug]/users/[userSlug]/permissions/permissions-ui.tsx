'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Can } from '@/lib/casl/Can'
import { ListLocationsByOrgIdOutput, LocationOut } from '@/lib/dtos/locations'
import { ListPermissionsOutput } from '@/lib/dtos/permissions'
import { GetRolesOutput, RoleOut } from '@/lib/dtos/roles'
import { Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { createUserLocationPermissions, deleteUserLocationAssignment } from './actions'

const toResources = (slugs: readonly string[]) => Array.from(new Set(slugs.map((s) => s.split('.')[0]))).sort()

export function PermissionsUI({
	locations,
	roles,
	permissions,
	userId,
	orgId,
	userRoles,
	userIsSuperAdmin,
}: {
	locations: ListLocationsByOrgIdOutput
	roles: GetRolesOutput
	permissions: ListPermissionsOutput
	userId: string
	orgId: string
	userRoles: GetRolesOutput
	userIsSuperAdmin: boolean
}) {
	const search = useSearchParams()

	// Check if we're viewing a specific location or the list
	const locationSlug = search.get('location')

	// Get all permission slugs from permissions prop (only LOCATION scoped)
	const locationPermissions = useMemo(() => permissions.filter((p) => p.scope === 'LOCATION'), [permissions])
	const permissionSlugs = useMemo(() => locationPermissions.map((permission) => permission.slug), [locationPermissions])

	// Create mapping from slug to ID for quick lookup
	const permissionSlugToId = useMemo(() => {
		const mapping: Record<string, string> = {}
		locationPermissions.forEach((permission) => {
			mapping[permission.slug] = permission.id
		})
		return mapping
	}, [locationPermissions])

	// If no locationSlug, show list view
	if (!locationSlug) {
		return (
			<LocationsList
				locations={locations}
				userRoles={userRoles}
				orgId={orgId}
				userId={userId}
				userIsSuperAdmin={userIsSuperAdmin}
			/>
		)
	}

	// If locationSlug exists, show permissions for that location
	return (
		<LocationPermissions
			locationSlug={locationSlug}
			locations={locations}
			roles={roles}
			permissionSlugs={permissionSlugs}
			permissionSlugToId={permissionSlugToId}
			userId={userId}
			userRoles={userRoles}
		/>
	)
}

function LocationsList({
	locations,
	userRoles,
	orgId,
	userId,
	userIsSuperAdmin,
}: {
	locations: ListLocationsByOrgIdOutput
	userRoles: GetRolesOutput
	orgId: string
	userId: string
	userIsSuperAdmin: boolean
}) {
	const router = useRouter()
	const pathname = usePathname()

	const editLocation = (locationSlug: string) => {
		router.push(`${pathname}?location=${locationSlug}`)
	}

	const clearPermissions = async (locationId: string, locationName: string) => {
		if (
			!confirm(`⚠️ WARNING: This will remove ALL permissions for ${locationName}!\n\nThis action cannot be undone.`)
		) {
			return
		}

		try {
			await deleteUserLocationAssignment({
				userId,
				locationId,
				orgId,
			})

			toast.success(`Permissions cleared for ${locationName}`)
			// Refresh the page to update the UI
			window.location.reload()
		} catch (error) {
			console.error('Error clearing permissions:', error)
			toast.error(`Failed to clear permissions for ${locationName}`)
		}
	}

	return (
		<div className="space-y-6 p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Location Permissions</h1>
					<p className="text-sm text-muted-foreground">Manage permissions for each location individually.</p>
				</div>
			</div>

			{locations.length === 0 ? (
				<EmptyState
					title={userIsSuperAdmin ? 'No locations found' : 'No permissions'}
					subtitle={
						<div className="flex flex-col gap-2">
							<span>
								{userIsSuperAdmin
									? 'Get started by creating your first location.'
									: 'You have no permissions in any location. Ask a super admin to configure your permissions for specific locations.'}
							</span>
							{userIsSuperAdmin && (
								<Button asChild className="mt-2 w-fit">
									<Link href={`/orgs/${pathname.split('/')[2]}/locations/new`}>Create Location</Link>
								</Button>
							)}
						</div>
					}
				/>
			) : (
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
									<TableHead>Role</TableHead>
									<TableHead className="w-[120px] text-center">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{locations.map((loc) => {
									// Find the role assigned to this location for the user
									const userRoleForLocation = userRoles.find((role: RoleOut) =>
										role.locations?.some((location: { party_id: string }) => location.party_id === loc.id)
									)
									return (
										<TableRow key={loc.id}>
											<TableCell className="font-medium">{loc.name}</TableCell>
											<TableCell className="text-muted-foreground capitalize">{loc.kind.toLowerCase()}</TableCell>
											<TableCell>
												{userRoleForLocation
													? userRoleForLocation.name || userRoleForLocation.slug
													: 'No role assigned'}
											</TableCell>
											<TableCell className="text-center">
												<Can I="write" this={{ __type: 'location', locationId: loc.id }} passThrough>
													{(allowed) => {
														return (
															<div className="flex items-center justify-center gap-1">
																<Tooltip>
																	<TooltipTrigger asChild>
																		<span className="inline-block">
																			<Button
																				variant="ghost"
																				size="sm"
																				onClick={() => (allowed ? editLocation(loc.slug) : undefined)}
																				className="h-8 w-8 p-0"
																				disabled={!allowed}
																			>
																				<Edit className="h-4 w-4" />
																				<span className="sr-only">Edit permissions for {loc.name}</span>
																			</Button>
																		</span>
																	</TooltipTrigger>
																	<TooltipContent>
																		{allowed
																			? 'Edit permissions for this location'
																			: "You don't have permission to edit this location"}
																	</TooltipContent>
																</Tooltip>
																{userRoleForLocation && (
																	<Tooltip>
																		<TooltipTrigger asChild>
																			<span className="inline-block">
																				<Button
																					variant="ghost"
																					size="sm"
																					onClick={() => (allowed ? clearPermissions(loc.id, loc.name) : undefined)}
																					className="h-8 w-8 p-0 text-destructive hover:text-destructive"
																					disabled={!allowed}
																				>
																					<Trash2 className="h-4 w-4" />
																					<span className="sr-only">Clear all permissions for {loc.name}</span>
																				</Button>
																			</span>
																		</TooltipTrigger>
																		<TooltipContent>
																			{allowed
																				? 'Clear all permissions for this location'
																				: "You don't have permission to clear permissions for this location"}
																		</TooltipContent>
																	</Tooltip>
																)}
															</div>
														)
													}}
												</Can>
											</TableCell>
										</TableRow>
									)
								})}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}
		</div>
	)
}

function LocationPermissions({
	locationSlug,
	locations,
	roles,
	permissionSlugs,
	permissionSlugToId,
	userId,
	userRoles,
}: {
	locationSlug: string
	locations: ListLocationsByOrgIdOutput
	roles: GetRolesOutput
	permissionSlugs: string[]
	permissionSlugToId: Record<string, string>
	userId: string
	userRoles: GetRolesOutput
}) {
	const router = useRouter()
	const pathname = usePathname()

	const resources = useMemo(() => toResources(permissionSlugs), [permissionSlugs])

	// Find user's primary role (prefer roles with permissions, then fallback to any user role)
	const userOrgRole = userRoles.find((role) => role.permissions && role.permissions.length > 0) || userRoles[0] // Fallback to first user role

	// Check if user has existing permissions for this location
	const existingUserPermissions = useMemo(() => {
		const currentLoc = locations.find((loc: LocationOut) => loc.slug === locationSlug)
		if (!currentLoc || !userRoles.length) return null

		// Find roles that have this location assigned to the user
		const relevantRoles = userRoles.filter((role) => role.locations?.some((loc) => loc.party_id === currentLoc.id))

		if (relevantRoles.length === 0) return null

		// Collect all permission slugs from relevant roles
		const permissionSlugs = new Set<string>()
		relevantRoles.forEach((role) => {
			role.permissions.forEach((permission) => {
				permissionSlugs.add(permission.slug)
			})
		})

		return permissionSlugs
	}, [locationSlug, locations, userRoles])

	// selection state - start with existing user permissions or admin role permissions
	const [selected, setSelected] = useState<Set<string>>(new Set())
	const [selectedRoleId, setSelectedRoleId] = useState<string>('')

	// modal state for custom role creation
	const [isCustomRoleModalOpen, setIsCustomRoleModalOpen] = useState(false)
	const [customRoleName, setCustomRoleName] = useState('')

	// Track original role permissions to detect modifications
	const [originalRolePermissions, setOriginalRolePermissions] = useState<Set<string>>(new Set())

	// Initialize permissions based on user's org role (prioritized) or existing location permissions
	useEffect(() => {
		if (userOrgRole) {
			// Always start with user's organization role selected
			const permissionSlugs = userOrgRole.permissions.map((p) => p.slug)
			const permissionSet = new Set(permissionSlugs)
			setSelected(permissionSet)
			setOriginalRolePermissions(permissionSet)
			setSelectedRoleId(userOrgRole.id)
		} else if (existingUserPermissions && existingUserPermissions.size > 0) {
			// Fallback to existing location permissions if user has no org role
			setSelected(new Set(existingUserPermissions))
			setOriginalRolePermissions(new Set(existingUserPermissions))
			setSelectedRoleId('') // No specific role selected when using existing permissions
		}
	}, [existingUserPermissions, userOrgRole])

	// When a role is selected, populate permissions based on that role
	const applyRole = (roleId: string) => {
		const role = roles.find((role: RoleOut) => role.id === roleId)
		if (role) {
			if (role.slug === 'custom') {
				// Custom role - reset all checkboxes for manual selection
				setSelected(new Set())
				setOriginalRolePermissions(new Set())
				setSelectedRoleId(roleId)
				return
			}
			// Extract permission slugs from the role's permissions
			const permissionSlugs = role.permissions.map((p) => p.slug)
			const permissionSet = new Set(permissionSlugs)
			setSelected(permissionSet)
			setOriginalRolePermissions(permissionSet)
		} else {
			// If no role selected, clear all permissions
			setSelected(new Set())
			setOriginalRolePermissions(new Set())
		}
		setSelectedRoleId(roleId)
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

	// Check if current selection differs from the original permissions
	const isModifiedFromOriginal = () => {
		return (
			selected.size !== originalRolePermissions.size ||
			![...selected].every((slug) => originalRolePermissions.has(slug))
		)
	}

	const onSave = async () => {
		const selectedRole = roles.find((role: RoleOut) => role.id === selectedRoleId)

		// If permissions have been modified from the original permissions, prompt to create custom role
		if (isModifiedFromOriginal()) {
			setIsCustomRoleModalOpen(true)
		} else if (selectedRole?.slug === 'custom') {
			// Custom role selected but not modified - still open modal
			setIsCustomRoleModalOpen(true)
		} else if (selectedRoleId && selectedRole) {
			// Normal save for predefined roles (no modifications)
			try {
				const result = await createUserLocationPermissions({
					userId,
					locationId: locationForDisplay!.id,
					roleId: selectedRoleId,
				})

				if (result.success) {
					toast.success('Permissions saved successfully!')
					goBack()
				} else {
					toast.error(`Error: ${result.error}`)
				}
			} catch (error) {
				toast.error(`Error saving permissions: ${error}`)
			}
		} else {
			// No role selected (using existing permissions) - prompt to create custom role
			setIsCustomRoleModalOpen(true)
		}
	}

	const onSaveCustomRole = async () => {
		if (!customRoleName.trim()) {
			toast.error('Please enter a name for the custom role')
			return
		}

		try {
			const permissionIds = Array.from(selected)
				.map((slug) => permissionSlugToId[slug])
				.filter(Boolean)

			const result = await createUserLocationPermissions({
				userId,
				locationId: locationForDisplay!.id,
				createCustom: true,
				customRoleName: customRoleName.trim(),
				permissionIds,
			})

			if (result.success) {
				toast.success(`Custom role "${customRoleName}" created and assigned successfully!`)
				// Reset modal state
				setIsCustomRoleModalOpen(false)
				setCustomRoleName('')
				goBack()
			} else {
				toast.error(`Error: ${result.error}`)
			}
		} catch (error) {
			toast.error(`Error creating custom role: ${error}`)
		}
	}

	const onCancelCustomRole = () => {
		setIsCustomRoleModalOpen(false)
		setCustomRoleName('')
	}

	const goBack = () => {
		router.push(pathname)
	}

	const locationForDisplay = locations.find((loc: LocationOut) => loc.slug === locationSlug)
	const locationName = locationForDisplay?.name || 'Unknown Location'

	return (
		<div className="space-y-6 p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Permissions</h1>
					<p className="text-sm text-muted-foreground">Managing permissions for {locationName}</p>
				</div>
				<Button onClick={onSave}>Save</Button>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle className="text-base">Read / Write Permissions</CardTitle>
							{existingUserPermissions && (
								<p className="text-xs text-muted-foreground mt-1">
									Pre-filled with user&apos;s existing permissions for this location
								</p>
							)}
						</div>
						<div className="flex items-center gap-2">
							<span className="text-sm text-muted-foreground">Role:</span>
							<Select value={selectedRoleId} onValueChange={applyRole}>
								<SelectTrigger className="w-[200px]">
									<SelectValue
										placeholder={existingUserPermissions ? 'Select a role to override...' : 'Select a role...'}
									/>
								</SelectTrigger>
								<SelectContent>
									{roles.map((role: RoleOut) => (
										<SelectItem key={role.id} value={role.id}>
											{role.name || role.slug}
											<span className="ml-2 text-xs text-muted-foreground">
												{role.slug === 'custom' ? '(manual selection)' : `(${role.permissions.length} permissions)`}
											</span>
										</SelectItem>
									))}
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
										<TableCell className="font-medium capitalize">
											{res === 'user' ? 'Users' : res === 'location' ? 'Locations' : res}
										</TableCell>
										<TableCell className="text-muted-foreground">
											{/* Replace with i18n lookup like t(`permissions.${res}.desc`) */}
											{res === 'user' && 'View or edit members'}
											{res === 'location' && 'View or edit locations'}
											{res === 'products' && 'View or edit product catalog'}
											{res === 'orders' && 'View or edit orders'}
											{res === 'inventory' && 'View or adjust inventory'}
										</TableCell>
										<TableCell className="text-center">
											<Checkbox
												checked={isReadChecked(res)}
												onCheckedChange={() => toggle(readSlug)}
												aria-label={`${res} read`}
											/>
										</TableCell>
										<TableCell className="text-center">
											<Checkbox
												checked={isWriteChecked(res)}
												onCheckedChange={() => toggle(writeSlug)}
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

			{/* Custom Role Creation Modal */}
			<Dialog open={isCustomRoleModalOpen} onOpenChange={setIsCustomRoleModalOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Create Custom Role</DialogTitle>
						<DialogDescription>
							The selected permissions differ from the chosen role. You are about to create a new custom role with these
							permissions. This role will be saved to your organization and assigned to this user for this location. Are
							you sure you want to proceed?
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid grid-cols-4 items-center gap-4">
							<Label htmlFor="role-name" className="text-right">
								Role Name
							</Label>
							<Input
								id="role-name"
								value={customRoleName}
								onChange={(e) => setCustomRoleName(e.target.value)}
								className="col-span-3"
								placeholder="Enter a name for the custom role"
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={onCancelCustomRole}>
							Cancel
						</Button>
						<Button onClick={onSaveCustomRole} disabled={!customRoleName.trim()}>
							Create Custom Role
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}
