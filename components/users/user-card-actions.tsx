'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Button } from '../ui/button'
import { CardAction } from '../ui/card'

export function UserCardActions() {
	const router = useRouter()
	const pathname = usePathname()

	return (
		<CardAction>
			<Button
				onClick={() => {
					router.push(`${pathname}/edit`)
				}}
			>
				Edit
			</Button>
		</CardAction>
	)
}
