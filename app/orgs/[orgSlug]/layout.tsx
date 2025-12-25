import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { Breadcrumbs } from '@/components/sidebar/nav-breadcrumbs'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AbilityProvider } from '@/lib/shared/casl/AbilityProvider'
import { getRulesForUser } from '@/lib/shared/casl/getRules'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { NextIntlClientProvider } from 'next-intl'
import { notFound } from 'next/navigation'
import { showOrganizationAction } from '../actions'

export default async function RootLayout({
	children,
	params,
}: Readonly<{
	children: React.ReactNode
	params: { orgSlug: string }
}>) {
	const { orgSlug } = await params
	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const organization = await showOrganizationAction(orgId)
	const rules = await getRulesForUser(orgId)

	if (!organization.success) {
		if (organization.error.code === ERROR_CODES.NOT_FOUND) {
			return notFound()
		}
		throw new Error(organization.error.message)
	}

	const orgData = organization.data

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
