import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { Breadcrumbs } from '@/components/sidebar/nav-breadcrumbs'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AbilityProvider } from '@/lib/casl/AbilityProvider'
import { getRulesForUser } from '@/lib/casl/getRules'
import { NotFoundError } from '@/lib/errors'
import { resolveOrgIdBySlug } from '@/lib/resolvers'
import { NextIntlClientProvider } from 'next-intl'
import { notFound } from 'next/navigation'
import { showOrganization } from '../actions'

export default async function RootLayout({
	children,
	params,
}: Readonly<{
	children: React.ReactNode
	params: { orgSlug: string }
}>) {
	const { orgSlug } = await params
	// Resolve org slug to org ID on server side
	const { id: orgId, error: orgError } = await resolveOrgIdBySlug(orgSlug)

	if (orgError) {
		if (orgError instanceof NotFoundError) {
			return notFound()
		} else {
			throw new Error(orgError.message)
		}
	}

	const org = await showOrganization(orgId)

	if (!org.success) {
		if (org.status === 404) {
			return notFound()
		} else {
			throw new Error(org.error.message)
		}
	}

	const orgData = org.data
	const { rules, error: rulesError } = await getRulesForUser()
	if (rulesError) {
		throw new Error()
	}

	return (
		<NextIntlClientProvider>
			<AbilityProvider rules={rules}>
				<SidebarProvider
					style={
						{
							'--sidebar-width': '350px',
						} as React.CSSProperties
					}
				>
					<AppSidebar organization={orgData} />
					<SidebarInset>
						<header className="bg-background sticky top-0 flex shrink-0 items-center gap-2 border-b p-4">
							<SidebarTrigger className="-ml-1" />
							<Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
							<Breadcrumbs />
						</header>
						<div className="flex flex-1 flex-col gap-4 p-4 pt-12 w-full max-w-7xl mx-auto">{children}</div>
					</SidebarInset>
				</SidebarProvider>
			</AbilityProvider>
		</NextIntlClientProvider>
	)
}
