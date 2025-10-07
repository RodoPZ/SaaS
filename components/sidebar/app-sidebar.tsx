'use client'

import { Building, Command, Users } from 'lucide-react'
import * as React from 'react'

import { NavOrg } from '@/components/sidebar/nav-org'
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar'
import { OrganizationOut } from '@/lib/dtos/organizations'
import { useParams, useRouter } from 'next/navigation'
import { NavProjects } from './nav-projects'

// This is sample data
const data = {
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
}

export function AppSidebar({
	organization,
	...props
}: React.ComponentProps<typeof Sidebar> & { organization: OrganizationOut }) {
	// Note: I'm using state to show active item.
	// IRL you should use the url/router.
	const [activeItem, setActiveItem] = React.useState(data.users)
	const { setOpen } = useSidebar()
	const router = useRouter()
	const params = useParams()
	const orgSlug = params.orgSlug as string
	console.log(activeItem)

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
												setActiveItem(item)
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
						subMenuItems={Object.values(activeItem.items).map((item) => ({
							...item,
							url: `/orgs/${orgSlug}/${item.url}`,
						}))}
						title={activeItem.title}
					/>
				</SidebarContent>
			</Sidebar>
		</Sidebar>
	)
}
