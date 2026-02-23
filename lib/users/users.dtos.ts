import { z } from 'zod'
import { OrganizationIdSchema } from '../organizations/organizations.dtos'

// Input DTOs

export const UserIdSchema = z.string().uuid()
export type UserId = z.infer<typeof UserIdSchema>

export const UpdateUserInputSchema = z.object({
	userId: UserIdSchema,
	orgId: OrganizationIdSchema,
	firstName: z.string().min(1, 'First name is required'),
	middleName: z.string().optional(),
	lastName: z.string().min(1, 'Last name is required'),
	gender: z.string().optional(),
	birthdate: z.string().optional(),
})

export type UpdateUserInput = z.infer<typeof UpdateUserInputSchema>

// Output DTOs

export const UserOutSchema = z.object({
	id: UserIdSchema,
	name: z.string(),
	email: z.string(),
	slug: z.string(),
	firstName: z.string(),
	middleName: z.string().optional(),
	lastName: z.string(),
	gender: z.string().optional(),
	birthdate: z.string().optional(),
	isSuperAdmin: z.boolean(),
})

export const ListUsersOutputSchema = z.array(UserOutSchema)

export type UserOut = z.infer<typeof UserOutSchema>
export type ListUsersOutput = z.infer<typeof ListUsersOutputSchema>
