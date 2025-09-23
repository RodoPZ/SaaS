// lib/dtos/users.ts
import { z } from 'zod'

export const ListUsersInputSchema = z.object({
	organizationId: z.string().uuid(), // Required: filter by organization
})

export type ListUsersInput = z.infer<typeof ListUsersInputSchema>

export const UserOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	username: z.string(),
	email: z.string(),
	slug: z.string(),
})

export const ListUsersOutputSchema = z.array(UserOutSchema)
export type UserOut = z.infer<typeof UserOutSchema>
export type ListUsersOutput = z.infer<typeof ListUsersOutputSchema>
