'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ActionResponse } from '@/lib/shared/actions/response'
import { UpdateUserInput, UserOut } from '@/lib/users/users.dtos'
import { toast } from 'sonner'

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
			firstName: user.firstName ?? '',
			middleName: user.middleName ?? '',
			lastName: user.lastName ?? '',
			gender: user.gender ?? '',
			birthdate: user.birthdate ?? '',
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

		const result = await updateUser({
			userId: user.id,
			...userData,
		})

		if (result.error) return toast.error(result.error.message)
		router.push(`/orgs/${orgSlug}/users/${userSlug}`)
	}

	return (
		<div className="container mx-auto py-6 max-w-2xl">
			<div className="space-y-6">
				<div>
					<h1 className="text-3xl font-bold">Edit User</h1>
					<p className="text-muted-foreground">Modify user information and permissions.</p>
				</div>

				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<div className="grid grid-cols-3 gap-4">
							<Controller
								control={form.control}
								name="firstName"
								render={({ field, fieldState }) => (
									<Field data-invalid={fieldState.invalid}>
										<FieldLabel htmlFor={field.name}>First Name</FieldLabel>
										<Input
											{...field}
											id={field.name}
											aria-invalid={fieldState.invalid}
											placeholder="Enter first name"
										/>
										{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
									</Field>
								)}
							/>
							<Controller
								control={form.control}
								name="middleName"
								render={({ field, fieldState }) => (
									<Field data-invalid={fieldState.invalid}>
										<FieldLabel htmlFor={field.name}>Middle Name</FieldLabel>
										<Input
											{...field}
											id={field.name}
											aria-invalid={fieldState.invalid}
											placeholder="Enter middle name (optional)"
										/>
										{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
									</Field>
								)}
							/>
							<Controller
								control={form.control}
								name="lastName"
								render={({ field, fieldState }) => (
									<Field data-invalid={fieldState.invalid}>
										<FieldLabel htmlFor={field.name}>Last Name</FieldLabel>
										<Input
											{...field}
											id={field.name}
											aria-invalid={fieldState.invalid}
											placeholder="Enter last name"
										/>
										{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
									</Field>
								)}
							/>
						</div>
						<Controller
							control={form.control}
							name="birthdate"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Birthdate</FieldLabel>
									<Input {...field} id={field.name} aria-invalid={fieldState.invalid} type="date" />
									{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
								</Field>
							)}
						/>
						<Controller
							control={form.control}
							name="gender"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Gender</FieldLabel>
									<Select name={field.name} value={field.value ?? ''} onValueChange={field.onChange}>
										<SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
											<SelectValue placeholder="Select gender" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="male">Male</SelectItem>
											<SelectItem value="female">Female</SelectItem>
											<SelectItem value="other">Other</SelectItem>
											<SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
										</SelectContent>
									</Select>
									{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
								</Field>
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
			</div>
		</div>
	)
}
