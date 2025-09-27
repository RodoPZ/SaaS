import { z } from 'zod'

// Input DTOs

export const GetLocationsByOrgSlugInputSchema = z.object({
	orgSlug: z.string().min(1),
})

export type GetLocationsByOrgSlugInput = z.infer<typeof GetLocationsByOrgSlugInputSchema>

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

export type LocationOut = z.infer<typeof LocationOutSchema>
export type GetLocationsByOrgSlugOutput = z.infer<typeof GetLocationsByOrgSlugOutputSchema>
