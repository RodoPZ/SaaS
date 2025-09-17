'use client'

import { Button } from '@/components/ui/button'
import { PlusIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function AddOrganizationButton() {
	const router = useRouter()
	return (
		<Button onClick={() => router.push('/form')}>
			<PlusIcon />
			Add Organization
		</Button>
	)
}
