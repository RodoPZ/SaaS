import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { z } from 'zod'

// Location kinds enum
export const LOCATION_KINDS = ['STORE', 'WAREHOUSE', 'OFFICE', 'KIOSK'] as const
export type LocationKind = (typeof LOCATION_KINDS)[number]
export const LocationIdSchema = z.string().uuid()
export type LocationId = z.infer<typeof LocationIdSchema>
// Input DTOs

export const CreateLocationInputSchema = z.object({
	orgId: OrganizationIdSchema,
	name: z.string().min(1),
	kind: z.enum(LOCATION_KINDS),
	timezone: z.string().optional(),
	code: z.string().optional(),
})

export const UpdateLocationInputSchema = z.object({
	orgId: OrganizationIdSchema,
	locationId: LocationIdSchema,
	name: z.string().min(1),
	kind: z.enum(LOCATION_KINDS),
	timezone: z.string().optional(),
	code: z.string().optional(),
})

export const ShowLocationInputSchema = z.object({
	orgId: OrganizationIdSchema,
	locationId: LocationIdSchema,
})

export const DeleteLocationInputSchema = z.object({
	orgId: OrganizationIdSchema,
	locationId: LocationIdSchema,
})

export type CreateLocationInput = z.infer<typeof CreateLocationInputSchema>
export type UpdateLocationInput = z.infer<typeof UpdateLocationInputSchema>
export type ShowLocationInput = z.infer<typeof ShowLocationInputSchema>
export type DeleteLocationInput = z.infer<typeof DeleteLocationInputSchema>

// Output DTOs

export const LocationOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	kind: z.enum(LOCATION_KINDS),
	code: z.string().nullable(),
	timezone: z.string().nullable(),
	is_public: z.boolean(),
})

export const ListLocationsByOrgIdOutputSchema = z.array(LocationOutSchema)

export const CreateLocationOutputSchema = LocationOutSchema

export const UpdateLocationOutputSchema = LocationOutSchema

export type LocationOut = z.infer<typeof LocationOutSchema>
export type ListLocationsByOrgIdOutput = z.infer<typeof ListLocationsByOrgIdOutputSchema>
export type CreateLocationOutput = z.infer<typeof CreateLocationOutputSchema>
export type UpdateLocationOutput = z.infer<typeof UpdateLocationOutputSchema>
