import { redirect } from 'next/navigation'

export default async function OrgsPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const { orgSlug } = await params
	redirect(`/orgs/${orgSlug}/dashboard`)
}
