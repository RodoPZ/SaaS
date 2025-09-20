'use client'

import { ArchiveX, Building, Command, File, Send, Trash2, Users } from 'lucide-react'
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
import { useRouter } from 'next/navigation'
import { NavProjects } from './nav-projects'

// This is sample data
const data = {
	navMain: [
		{
			title: 'Organizations',
			url: '/organizations',
			icon: Building,
			isActive: true,
		},
		{
			title: 'Drafts',
			url: '#',
			icon: File,
			isActive: false,
		},
		{
			title: 'Sent',
			url: '#',
			icon: Send,
			isActive: false,
		},
		{
			title: 'Junk',
			url: '#',
			icon: ArchiveX,
			isActive: false,
		},
		{
			title: 'Trash',
			url: '#',
			icon: Trash2,
			isActive: false,
		},
	],
	projects: [
		{
			name: 'Listado de usuarios',
			url: '/organizations',
			icon: Users,
		},
	],
}

export function AppSidebar({
	organization,
	...props
}: React.ComponentProps<typeof Sidebar> & { organization: OrganizationOut }) {
	// Note: I'm using state to show active item.
	// IRL you should use the url/router.
	const [activeItem, setActiveItem] = React.useState(data.navMain[0])
	const { setOpen } = useSidebar()
	const router = useRouter()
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
										<span className="truncate font-medium">Acme Inc</span>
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
								{data.navMain.map((item) => (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											tooltip={{
												children: item.title,
												hidden: false,
											}}
											onClick={() => {
												setActiveItem(item)
												router.push(item.url)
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
					<NavProjects projects={data.projects} />
				</SidebarContent>
			</Sidebar>
		</Sidebar>
	)
}
