import { AppSidebar } from '@/components/sidebar/app-sidebar'
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { createClient } from '@/lib/supabase/server'
import { NextIntlClientProvider } from 'next-intl'
import { redirect } from 'next/navigation'
import { getOrganizationBySlug } from '../actions'

export default async function RootLayout({
	children,
	params,
}: Readonly<{
	children: React.ReactNode
	params: { orgId: string }
}>) {
	const supabase = await createClient()
	const { data, error } = await supabase.auth.getUser()

	if (error || !data?.user) {
		redirect('/auth/login')
	}

	const orgId = await params.orgId
	const org = await getOrganizationBySlug(orgId)

	return (
		<NextIntlClientProvider>
			<SidebarProvider
				style={
					{
						'--sidebar-width': '350px',
					} as React.CSSProperties
				}
			>
				<AppSidebar organization={org} />
				<SidebarInset>
					<header className="bg-background sticky top-0 flex shrink-0 items-center gap-2 border-b p-4">
						<SidebarTrigger className="-ml-1" />
						<Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
						<Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem className="hidden md:block">
									<BreadcrumbLink href="#">All Inboxes</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator className="hidden md:block" />
								<BreadcrumbItem>
									<BreadcrumbPage>Inbox</BreadcrumbPage>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</header>
					<div className="flex flex-1 flex-col gap-4 p-4 pt-12 w-full max-w-7xl mx-auto">{children}</div>
				</SidebarInset>
			</SidebarProvider>
		</NextIntlClientProvider>
	)
}
