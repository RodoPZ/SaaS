type NoPermissionsProps = {
	title: string
	message?: string
}

export function NoPermissions({ title, message = 'You have no permissions.' }: NoPermissionsProps) {
	return (
		<div className="space-y-2">
			<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{title}</h2>
			<p className="leading-7 text-muted-foreground">{message}</p>
		</div>
	)
}
