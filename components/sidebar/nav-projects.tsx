'use client'

import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'

import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
} from '@/components/ui/sidebar'

export function NavProjects({
	subMenuItems,
	title,
}: {
	subMenuItems: {
		title: string
		url: string
		icon: LucideIcon
		items?: {
			title: string
			url: string
			icon: LucideIcon
		}[]
	}[]
	title: string
}) {
	return (
		<SidebarGroup className="group-data-[collapsible=icon]:hidden">
			<SidebarGroupLabel>{title}</SidebarGroupLabel>
			<SidebarMenu>
				{subMenuItems.map((item) => (
					<SidebarMenuItem key={item.title}>
						{item.items ? (
							<>
								<SidebarMenuButton>
									<item.icon />
									<span>{item.title}</span>
								</SidebarMenuButton>
								<SidebarMenuSub>
									{item.items.map((subItem) => (
										<SidebarMenuSubItem key={subItem.title}>
											<SidebarMenuSubButton asChild>
												<Link href={subItem.url}>
													<subItem.icon />
													<span>{subItem.title}</span>
												</Link>
											</SidebarMenuSubButton>
										</SidebarMenuSubItem>
									))}
								</SidebarMenuSub>
							</>
						) : (
							<SidebarMenuButton asChild>
								<Link href={item.url}>
									<item.icon />
									<span>{item.title}</span>
								</Link>
							</SidebarMenuButton>
						)}
					</SidebarMenuItem>
				))}
			</SidebarMenu>
		</SidebarGroup>
	)
}
