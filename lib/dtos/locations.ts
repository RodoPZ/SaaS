import { z } from 'zod'

// Input DTOs

export const ListLocationsByOrgIdInputSchema = z.object({
	orgId: z.string().uuid(),
})

export const CreateLocationInputSchema = z.object({
	orgId: z.string().uuid(),
	name: z.string().min(1),
	kind: z.enum(['STORE', 'WAREHOUSE', 'OFFICE', 'KIOSK']),
	timezone: z.string().optional(),
	code: z.string().optional(),
})

export type ListLocationsByOrgIdInput = z.infer<typeof ListLocationsByOrgIdInputSchema>
export type CreateLocationInput = z.infer<typeof CreateLocationInputSchema>

// Output DTOs

export const LocationOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	slug: z.string(),
	kind: z.enum(['STORE', 'WAREHOUSE', 'OFFICE', 'KIOSK']),
	code: z.string().nullable(),
	timezone: z.string().nullable(),
	is_public: z.boolean(),
})

export const ListLocationsByOrgIdOutputSchema = z.array(LocationOutSchema)

export const CreateLocationOutputSchema = LocationOutSchema

export type LocationOut = z.infer<typeof LocationOutSchema>
export type ListLocationsByOrgIdOutput = z.infer<typeof ListLocationsByOrgIdOutputSchema>
export type CreateLocationOutput = z.infer<typeof CreateLocationOutputSchema>
