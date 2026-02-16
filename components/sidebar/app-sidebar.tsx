'use client'

import { Building, Command, LogOut, Package, Settings, Users, type LucideIcon } from 'lucide-react'
import * as React from 'react'

import { NavOrg } from '@/components/sidebar/nav-org'
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar'
import { OrganizationOut } from '@/lib/organizations/organizations.dtos'
import { createClient } from '@/lib/shared/supabase/client'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { NavProjects } from './nav-projects'

// Menu item type
type MenuItem = {
	title: string
	url: string
	icon: LucideIcon
	isActive: boolean
	items: {
		title: string
		url: string
		icon: LucideIcon
		items?: {
			title: string
			url: string
			icon: LucideIcon
		}[]
	}[]
}

// This is sample data
const data: Record<string, MenuItem> = {
	users: {
		title: 'Users',
		url: 'users',
		icon: Users,
		isActive: true,
		items: [
			{
				title: 'Listado de usuarios',
				url: 'users',
				icon: Users,
			},
		],
	},
	locations: {
		title: 'Locations',
		url: 'locations',
		icon: Building,
		isActive: false,
		items: [
			{
				title: 'Listado de ubicaciones',
				url: 'locations',
				icon: Building,
			},
		],
	},
	products: {
		title: 'Products',
		url: 'products',
		icon: Package,
		isActive: false,
		items: [
			{
				title: 'Listado de productos',
				url: 'products',
				icon: Package,
			},
			{
				title: 'Config',
				url: 'products/config',
				icon: Settings,
				items: [
					{
						title: 'Categories',
						url: 'products/config/categories',
						icon: Package,
					},
				],
			},
		],
	},
}

export function AppSidebar({
	organization,
	...props
}: React.ComponentProps<typeof Sidebar> & { organization: OrganizationOut }) {
	const { setOpen } = useSidebar()
	const router = useRouter()
	const [isLoggingOut, setIsLoggingOut] = React.useState(false)
	const params = useParams()
	const pathname = usePathname()
	const orgSlug = params.orgSlug as string
	const activeItem = React.useMemo(() => {
		const segments = pathname.split('/').filter(Boolean)
		const topSection = segments[2]

		if (topSection === 'locations') return data.locations
		if (topSection === 'products') return data.products
		return data.users
	}, [pathname])

	const handleLogout = async () => {
		if (isLoggingOut) return
		setIsLoggingOut(true)

		const supabase = createClient()
		await supabase.auth.signOut()
		router.replace('/auth/login')
		router.refresh()
	}

	return (
		<Sidebar collapsible="icon" className="overflow-hidden *:data-[sidebar=sidebar]:flex-row" {...props}>
			<Sidebar collapsible="none" className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r">
				<SidebarHeader>
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
								<a href="#">
									<div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
										<Command className="size-4" />
									</div>
									<div className="grid flex-1 text-left text-sm leading-tight">
										<span className="truncate font-medium">{organization.name}</span>
										<span className="truncate text-xs">Enterprise</span>
									</div>
								</a>
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarHeader>
				<SidebarContent>
					<SidebarGroup>
						<SidebarGroupContent className="px-1.5 md:px-0">
							<SidebarMenu>
								{Object.values(data).map((item) => (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											tooltip={{
												children: item.title,
												hidden: false,
											}}
											onClick={() => {
												router.push(`/orgs/${orgSlug}/${item.url}`)
												setOpen(true)
											}}
											isActive={activeItem?.title === item.title}
											className="px-2.5 md:px-2"
										>
											<item.icon />
											<span>{item.title}</span>
										</SidebarMenuButton>
									</SidebarMenuItem>
								))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				</SidebarContent>
				<SidebarFooter>
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton
								tooltip={{ children: 'Log out', hidden: false }}
								onClick={handleLogout}
								disabled={isLoggingOut}
								className="px-2.5 md:px-2"
							>
								<LogOut />
								<span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarFooter>
			</Sidebar>

			<Sidebar collapsible="none" className="hidden flex-1 md:flex">
				<SidebarHeader>
					<SidebarMenu>
						<SidebarMenuItem>
							<NavOrg organization={organization} />
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarHeader>
				<SidebarContent>
					<NavProjects
						subMenuItems={activeItem.items.map((item) => ({
							...item,
							url: `/orgs/${orgSlug}/${item.url}`,
							...(item.items && {
								items: item.items.map((subItem) => ({
									...subItem,
									url: `/orgs/${orgSlug}/${subItem.url}`,
								})),
							}),
						}))}
						title={activeItem.title}
					/>
				</SidebarContent>
			</Sidebar>
		</Sidebar>
	)
}
