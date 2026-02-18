'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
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
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ListLocationsByOrgIdOutput, LocationOut } from '@/lib/locations/locations.dtos'
import {
	CreateRoleInput,
	CreateRoleOutput,
	ListPermissionsOutput,
	PermissionOut,
} from '@/lib/permissions/permissions.dtos'
import { ListRolesOutput, RoleOut } from '@/lib/roles/roles.dtos'
import { ActionResponse } from '@/lib/shared/actions/response'
import { Can } from '@/lib/shared/casl/Can'
import { NotFoundError } from '@/lib/shared/errors'
import { Edit, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { createRoleAction } from './actions'

const customRoleFormSchema = z.object({
	name: z.string().min(1, {
		message: 'Role name is required.',
	}),
})

type CustomRoleFormData = z.infer<typeof customRoleFormSchema>

export function PermissionsUI({
	locations,
	userRoles,
	allAvailableRoles,
	permissions,
	userId,
	userIsSuperAdmin,
	createRole,
	deleteUserLocationAssignment,
}: {
	locations: ListLocationsByOrgIdOutput
	userRoles: ListRolesOutput
	allAvailableRoles: ListRolesOutput
	permissions: ListPermissionsOutput
	userId: string
	userIsSuperAdmin: boolean
	createRole: (input: CreateRoleInput) => Promise<ActionResponse<CreateRoleOutput>>
	deleteUserLocationAssignment: (input: unknown) => Promise<ActionResponse<void>>
}) {
	const search = useSearchParams()
	const locationSlug = search.get('location')

	// If no locationSlug, show list view
	if (!locationSlug) {
		return (
			<LocationsList
				locations={locations}
				userRoles={userRoles}
				userIsSuperAdmin={userIsSuperAdmin}
				deleteUserLocationAssignment={deleteUserLocationAssignment}
			/>
		)
	}

	const location = locations.find((loc: LocationOut) => loc.slug === locationSlug)
	if (!location) throw new NotFoundError()
	const locationUserRole = userRoles.find((role: RoleOut) =>
		role.roleLocations?.some((rl) => rl.locationId === location.id)
	)
	const rolePermissions = locationUserRole?.permissionIds?.map((permissionId) =>
		permissions.find((p) => p.id === permissionId)
	)
	const role = locationUserRole
		? {
				...locationUserRole,
				permissions: rolePermissions?.filter((p): p is PermissionOut => p !== undefined) ?? [],
				location: location,
			}
		: null

	// If locationSlug exists, show permissions for that location
	return (
		<LocationPermissions
			location={location}
			role={role}
			allAvailableRoles={allAvailableRoles}
			permissions={permissions}
			userId={userId}
			createRole={createRole}
		/>
	)
}

function LocationsList({
	locations,
	userIsSuperAdmin,
	userRoles,
	deleteUserLocationAssignment,
}: {
	locations: ListLocationsByOrgIdOutput
	userRoles: ListRolesOutput
	userIsSuperAdmin: boolean
	deleteUserLocationAssignment: (input: unknown) => Promise<ActionResponse<void>>
}) {
	const router = useRouter()
	const pathname = usePathname()

	// Dialog state for clear permissions confirmation
	const [clearDialogOpen, setClearDialogOpen] = useState(false)
	const [locationToClear, setLocationToClear] = useState<{ id: string; name: string } | null>(null)

	const openClearDialog = (locationId: string, locationName: string) => {
		setLocationToClear({ id: locationId, name: locationName })
		setClearDialogOpen(true)
	}

	const clearPermissions = async () => {
		if (!locationToClear) return

		// Find the role assignment for this location
		const userRoleForLocation = userRoles.find((role: RoleOut) =>
			role.roleLocations?.some((rl) => rl.locationId === locationToClear.id)
		)
		const assignmentId = userRoleForLocation?.roleLocations?.find(
			(rl) => rl.locationId === locationToClear.id
		)?.userLocationAssignmentId

		if (!assignmentId) return toast.error('Could not find assignment for this location')

		const promise = (async () => {
			const response = await deleteUserLocationAssignment(assignmentId)
			if (response.error) {
				const error = new Error(response.error.message)
				error.name = `Error ${response.status}`
				throw error
			}
			return response.data
		})()

		toast.promise(promise, {
			loading: 'Clearing permissions...',
			success: () => `Permissions cleared for ${locationToClear?.name}`,
			error: (err) => ({
				message: err.name,
				description: err.message,
			}),
		})

		await promise
		setClearDialogOpen(false)
		setLocationToClear(null)
		router.refresh()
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
										role.roleLocations?.some((rl) => rl.locationId === loc.id)
									)
									return (
										<TableRow key={loc.id}>
											<TableCell className="font-medium">{loc.name}</TableCell>
											<TableCell className="text-muted-foreground capitalize">{loc.kind.toLowerCase()}</TableCell>
											<TableCell>
												{userRoleForLocation
													? userRoleForLocation.name || userRoleForLocation.slug
													: (
														<Badge
															variant="outline"
															className="border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300"
														>
															No role assigned
														</Badge>
													)}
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
																				variant={userRoleForLocation ? 'ghost' : 'outline'}
																				size="sm"
																				onClick={() =>
																					allowed ? router.push(`${pathname}?location=${loc.slug}`) : undefined
																				}
																				className={
																					userRoleForLocation ? 'h-8 w-8 p-0' : 'h-8 px-3 gap-1'
																				}
																				disabled={!allowed}
																			>
																				{userRoleForLocation ? (
																					<>
																						<Edit className="h-4 w-4" />
																						<span className="sr-only">Edit permissions for {loc.name}</span>
																					</>
																				) : (
																					<>
																						<Plus className="h-4 w-4" />
																						<span>Add role</span>
																					</>
																				)}
																			</Button>
																		</span>
																	</TooltipTrigger>
																	<TooltipContent>
																		{allowed
																			? userRoleForLocation
																				? 'Edit permissions for this location'
																				: 'Add a role for this location'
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
																					onClick={() => (allowed ? openClearDialog(loc.id, loc.name) : undefined)}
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

			{/* Clear Permissions Confirmation Dialog */}
			<Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Clear All Permissions</DialogTitle>
						<DialogDescription>
							⚠️ WARNING: This will remove ALL permissions for <strong>{locationToClear?.name}</strong>!
							<br />
							The role will not be deleted.
							<br />
							This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setClearDialogOpen(false)}>
							Cancel
						</Button>
						<Button variant="destructive" onClick={clearPermissions}>
							Clear All Permissions
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}

function LocationPermissions({
	location,
	role,
	allAvailableRoles,
	permissions,
	userId,
	createRole,
}: {
	location: LocationOut
	role: (RoleOut & { location: LocationOut; permissions: ListPermissionsOutput }) | null
	allAvailableRoles: ListRolesOutput
	permissions: ListPermissionsOutput
	userId: string
	createRole: (input: CreateRoleInput) => Promise<ActionResponse<CreateRoleOutput>>
}) {
	const router = useRouter()
	const pathname = usePathname()
	const isNewRole = !role || !role.id

	// selection state - start with existing user permissions or admin role permissions
	const [selectedPermissions, setSelectedPermissions] = useState<PermissionOut[]>([])
	const [selectedRole, setSelectedRole] = useState<RoleOut | null>(null)

	// modal state for custom role creation
	const [isCustomRoleModalOpen, setIsCustomRoleModalOpen] = useState(false)

	// Form for custom role creation
	const customRoleForm = useForm<CustomRoleFormData>({
		resolver: zodResolver(customRoleFormSchema),
		defaultValues: {
			name: '',
		},
	})

	// Track original role permissions to detect modifications
	const [originalRolePermissions, setOriginalRolePermissions] = useState<PermissionOut[]>([])
	const permissionsByResource = useMemo(() => {
		return permissions.reduce((acc: Record<string, PermissionOut[]>, p: PermissionOut) => {
			acc[p.resource] = [...(acc[p.resource] || []), p]
			return acc
		}, {})
	}, [permissions])

	// Initialize all
	useEffect(() => {
		if (isNewRole) {
			const customRole = allAvailableRoles.find((role: RoleOut) => role.slug === 'custom')
			setSelectedPermissions([])
			setOriginalRolePermissions([])
			setSelectedRole(customRole ?? null)
			return
		}

		setSelectedPermissions(role.permissions ?? [])
		setOriginalRolePermissions(role.permissions ?? [])
		setSelectedRole(role ?? null)
	}, [role])

	// When a role is selected, populate permissions based on that role
	const applyRole = (roleId: string) => {
		const role = allAvailableRoles.find((role: RoleOut) => role.id === roleId)

		if (!role) return

		const rolesPermissions: PermissionOut[] = (role.permissionIds ?? [])
			.map((permissionId) => permissions.find((permission) => permission.id === permissionId))
			.filter((permission): permission is PermissionOut => permission !== undefined)

		setSelectedPermissions(rolesPermissions)
		setOriginalRolePermissions(rolesPermissions)
		setSelectedRole(role ?? null)
	}

	const toggle = (permission: PermissionOut) => {
		setSelectedPermissions((prev: PermissionOut[]) => {
			if (prev.some((p) => p.id === permission.id)) {
				return prev.filter((p) => p.id !== permission.id)
			} else {
				return [...prev, permission]
			}
		})
	}

	const isReadChecked = (permissionId: string) => selectedPermissions.some((p) => p.id === permissionId)
	const isWriteChecked = (permissionId: string) => selectedPermissions.some((p) => p.id === permissionId)

	const readPermissions = permissions.filter((p) => p.action === 'read')
	const writePermissions = permissions.filter((p) => p.action === 'write')

	const allReadChecked = readPermissions.every((p) => selectedPermissions.some((p2) => p2.id === p.id))
	const someReadChecked = readPermissions.some((p) => selectedPermissions.some((p2) => p2.id === p.id))
	const allWriteChecked = writePermissions.every((p) => selectedPermissions.some((p2) => p2.id === p.id))
	const someWriteChecked = writePermissions.some((p) => selectedPermissions.some((p2) => p2.id === p.id))

	const toggleAllRead = () => {
		setSelectedPermissions((prev: PermissionOut[]) => {
			const filtered = prev.filter((p) => p.action !== 'read')
			return allReadChecked ? filtered : [...filtered, ...readPermissions]
		})
	}

	const toggleAllWrite = () => {
		setSelectedPermissions((prev: PermissionOut[]) => {
			const filtered = prev.filter((p) => p.action !== 'write')
			return allWriteChecked ? filtered : [...filtered, ...writePermissions]
		})
	}

	// Check if current selection differs from the original permissions
	const isModifiedFromOriginal = () => {
		return (
			selectedPermissions.length !== originalRolePermissions.length ||
			!selectedPermissions.every((p) => originalRolePermissions.some((p2) => p2.id === p.id))
		)
	}

	const onSave = async () => {
		if (!createRole) return
		// If permissions have been modified from the original permissions, prompt to create custom role
		if (isModifiedFromOriginal()) {
			setIsCustomRoleModalOpen(true)
		} else {
			// Validate input with Zod
			const input = {
				userId,
				locationId: location.id,
				roleId: selectedRole?.id,
			}

			const promise = (async () => {
				const result = await createRoleAction(input)
				if (result.error) {
					const error = new Error(result.error.message)
					error.name = `Error ${result.status}`
					throw error
				}
				return result.data
			})()

			toast.promise(promise, {
				loading: 'Saving role...',
				success: () => 'Role saved successfully',
				error: (err) => ({
					message: err.name,
					description: err.message,
				}),
			})

			await promise
			router.push(pathname)
		}
	}

	const onSaveCustomRole = async (values: CustomRoleFormData) => {
		if (!createRole) return

		const permissionIds = Array.from(selectedPermissions.map((p) => p.id))

		// Validate input with Zod
		const input = {
			userId,
			locationId: location.id,
			name: values.name.trim(),
			permissionIds,
		}

		const promise = (async () => {
			const result = await createRoleAction(input)
			if (result.error) {
				const error = new Error(result.error.message)
				error.name = `Error ${result.status}`

				switch (result.error.code) {
					case 'DUPLICATED_RESOURCE':
						error.message = 'A role with this name already exists, please choose a different name'
						break
					case 'DUPLICATED_PERMISSIONS': {
						const roleId = result.error.message
						const role = allAvailableRoles.find((role: RoleOut) => role.id === roleId)
						error.message = `A role with these permissions already exists: ${role?.name || role?.slug || roleId}`
						break
					}
					default:
						break
				}

				throw error
			}
			return result.data
		})()

		toast.promise(promise, {
			loading: 'Creating custom role...',
			success: (data) => `Custom role ${data?.name} created successfully`,
			error: (err) => ({
				message: err.name,
				description: err.message,
			}),
		})

		await promise
		router.push(pathname)
	}

	const onCancelCustomRole = () => {
		setIsCustomRoleModalOpen(false)
		customRoleForm.reset()
	}

	return (
		<div className="space-y-6 p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Permissions</h1>
					<p className="text-sm text-muted-foreground">Managing permissions for {location.name}</p>
				</div>
				<Button onClick={onSave}>Save</Button>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle className="text-base">Read / Write Permissions</CardTitle>
							{!!role && (
								<p className="text-xs text-muted-foreground mt-1">
									Pre-filled with user&apos;s existing permissions for this location
								</p>
							)}
						</div>
						<div className="flex items-center gap-2">
							<span className="text-sm text-muted-foreground">Role:</span>
							<Select value={selectedRole?.id ?? ''} onValueChange={applyRole}>
								<SelectTrigger className="w-[200px]">
									<SelectValue placeholder={role ? 'Select a role to override...' : 'Select a role...'} />
								</SelectTrigger>
								<SelectContent>
									{allAvailableRoles.map((role: RoleOut) => (
										<SelectItem key={role.id} value={role.id}>
											{role.name || role.slug}
											<span className="ml-2 text-xs text-muted-foreground">
												{role.slug === 'custom' ? '(manual selection)' : `(${role.permissionIds?.length} permissions)`}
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
							{Object.entries(permissionsByResource).map(([resource, permissions], index) => {
								const readPermission = permissions.find((p) => p.action === 'read')
								const writePermission = permissions.find((p) => p.action === 'write')
								return (
									<TableRow key={`${resource}-${index}`}>
										<TableCell className="font-medium capitalize">
											{resource === 'users' ? 'Users' : resource === 'locations' ? 'Locations' : resource}
										</TableCell>
										<TableCell className="text-muted-foreground">
											{/* Replace with i18n lookup like t(`permissions.${res}.desc`) */}
											{resource === 'users' && 'View or edit members'}
											{resource === 'locations' && 'View or edit locations'}
											{resource === 'products' && 'View or edit product catalog'}
											{resource === 'orders' && 'View or edit orders'}
											{resource === 'inventory' && 'View or adjust inventory'}
										</TableCell>
										{readPermission && (
											<TableCell className="text-center">
												<Checkbox
													checked={isReadChecked(readPermission.id)}
													onCheckedChange={() => toggle(readPermission)}
													aria-label={`${resource} read`}
												/>
											</TableCell>
										)}
										{writePermission && (
											<TableCell className="text-center">
												<Checkbox
													checked={isWriteChecked(writePermission.id)}
													onCheckedChange={() => toggle(writePermission)}
													aria-label={`${resource} write`}
												/>
											</TableCell>
										)}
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
					<form onSubmit={customRoleForm.handleSubmit(onSaveCustomRole)} className="space-y-4">
						<Controller
							control={customRoleForm.control}
							name="name"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Role Name</FieldLabel>
									<Input
										{...field}
										id={field.name}
										aria-invalid={fieldState.invalid}
										placeholder="Enter a name for the custom role"
									/>
									{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
								</Field>
							)}
						/>
						<DialogFooter>
							<Button type="button" variant="outline" onClick={onCancelCustomRole}>
								Cancel
							</Button>
							<Button type="submit" disabled={customRoleForm.formState.isSubmitting}>
								{customRoleForm.formState.isSubmitting ? 'Creating...' : 'Create Custom Role'}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	)
}
