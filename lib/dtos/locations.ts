import { z } from 'zod'

// Input DTOs

export const GetLocationsByOrgSlugInputSchema = z.object({
	orgSlug: z.string().min(1),
})

export const CreateLocationInputSchema = z.object({
	orgSlug: z.string().min(1),
	name: z.string().min(1),
	kind: z.enum(['STORE', 'WAREHOUSE', 'OFFICE', 'KIOSK']),
	timezone: z.string().optional(),
	code: z.string().optional(),
})

export type GetLocationsByOrgSlugInput = z.infer<typeof GetLocationsByOrgSlugInputSchema>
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

export const GetLocationsByOrgSlugOutputSchema = z.array(LocationOutSchema)

export const CreateLocationOutputSchema = LocationOutSchema

export type LocationOut = z.infer<typeof LocationOutSchema>
export type GetLocationsByOrgSlugOutput = z.infer<typeof GetLocationsByOrgSlugOutputSchema>
export type CreateLocationOutput = z.infer<typeof CreateLocationOutputSchema>
