// app/not-found.tsx
export default function CustomNotFound() {
	return (
		<div className="flex flex-col items-center justify-center" style={{ marginTop: '10%' }}>
			<h1 className="text-3xl font-bold">🚫 Page not found</h1>
			<p className="mt-2 text-muted-foreground">Sorry, we couldn’t find what you were looking for.</p>
			<a href="/" className="mt-6 rounded bg-primary px-4 py-2 text-white hover:bg-primary/90">
				Go back home
			</a>
		</div>
	)
}
