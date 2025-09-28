import { AddLocationForm } from '@/app/orgs/[orgSlug]/locations/new/add-location-form'

export default function AddLocationPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	// Note: We'll handle params resolution in the form component for now
	return <AddLocationForm />
}
