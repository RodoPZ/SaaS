import { z } from 'zod'

// Input DTOs

export const ListUsersInputSchema = z.object({
	organizationId: z.string().uuid(),
})

export const GetUserBySlugInputSchema = z.object({
	userSlug: z.string().min(1),
})

export const UpdateUserInputSchema = z.object({
	userId: z.string().uuid(),
	firstName: z.string().min(1, 'First name is required'),
	middleName: z.string().optional(),
	lastName: z.string().min(1, 'Last name is required'),
	gender: z.string().optional(),
	birthdate: z.string().optional(),
})

export type ListUsersInput = z.infer<typeof ListUsersInputSchema>
export type GetUserBySlugInput = z.infer<typeof GetUserBySlugInputSchema>
export type UpdateUserInput = z.infer<typeof UpdateUserInputSchema>

// Output DTOs

export const UserOutSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	email: z.string(),
	slug: z.string(),
	firstName: z.string(),
	middleName: z.string().optional(),
	lastName: z.string(),
	gender: z.string().optional(),
	birthdate: z.string().optional(),
})

export const ListUsersOutputSchema = z.array(UserOutSchema)

export type UserOut = z.infer<typeof UserOutSchema>
export type ListUsersOutput = z.infer<typeof ListUsersOutputSchema>
