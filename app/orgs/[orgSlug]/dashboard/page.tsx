export default async function DashboardPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const { orgSlug } = await params

	return (
		<div className="space-y-2">
			<h1 className="text-2xl font-semibold tracking-tight">Welcome</h1>
			<p className="text-sm text-muted-foreground">Welcome to the {orgSlug} dashboard.</p>
		</div>
	)
}
