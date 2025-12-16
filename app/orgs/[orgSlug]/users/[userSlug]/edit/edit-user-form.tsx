'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ActionResponse } from '@/lib/shared/actions/response'
import { handleFormResponse } from '@/lib/shared/client-utils'
import { UpdateUserInput, UserOut } from '@/lib/users/users.dtos'

const formSchema = z.object({
	firstName: z.string().min(1, {
		message: 'First name is required.',
	}),
	middleName: z.string().optional(),
	lastName: z.string().min(1, {
		message: 'Last name is required.',
	}),
	gender: z.string().optional(),
	birthdate: z.string().optional(),
})

interface EditUserFormProps {
	user: UserOut
	orgSlug: string
	userSlug: string
	updateUser?: (input: UpdateUserInput) => Promise<ActionResponse<UserOut>>
}

export function EditUserForm({ user, orgSlug, userSlug, updateUser }: EditUserFormProps) {
	const router = useRouter()
	const isNewRecord = !user.id

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			firstName: user.firstName,
			middleName: user.middleName,
			lastName: user.lastName,
			gender: user.gender,
			birthdate: user.birthdate,
		},
	})

	async function onSubmit(values: z.infer<typeof formSchema>) {
		if (isNewRecord || !updateUser) return

		const userData = {
			firstName: values.firstName,
			lastName: values.lastName,
			middleName: values.middleName,
			gender: values.gender,
			birthdate: values.birthdate,
		}

		const result = await updateUserAction({
			userId: user.id,
			...userData,
		})
		handleFormResponse(result, () => router.push(`/orgs/${orgSlug}/users/${userSlug}`))
	}

	return (
		<div className="container mx-auto py-6 max-w-2xl">
			<div className="space-y-6">
				<div>
					<h1 className="text-3xl font-bold">Edit User</h1>
					<p className="text-muted-foreground">Modify user information and permissions.</p>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<div className="grid grid-cols-3 gap-4">
							<FormField
								control={form.control}
								name="firstName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>First Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter first name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="middleName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Middle Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter middle name (optional)" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="lastName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Last Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter last name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<FormField
							control={form.control}
							name="birthdate"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Birthdate</FormLabel>
									<FormControl>
										<Input type="date" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="gender"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Gender</FormLabel>
									<Select onValueChange={field.onChange} value={field.value || ''}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select gender (optional)" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="male">Male</SelectItem>
											<SelectItem value="female">Female</SelectItem>
											<SelectItem value="other">Other</SelectItem>
											<SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
						<Separator />

						<div className="flex justify-end space-x-2">
							<Button type="button" variant="outline" onClick={() => router.back()}>
								Cancel
							</Button>
							<Button type="submit" disabled={form.formState.isSubmitting}>
								{form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
							</Button>
						</div>
					</form>
				</Form>
			</div>
		</div>
	)
}
