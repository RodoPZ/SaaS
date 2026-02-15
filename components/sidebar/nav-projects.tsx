'use client'

import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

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
	const pathname = usePathname()
	const normalizePath = (path: string) => path.replace(/\/+$/, '')
	const currentPath = normalizePath(pathname)

	const isPathActive = (targetPath: string) => {
		const normalizedTarget = normalizePath(targetPath)
		return currentPath === normalizedTarget || currentPath.startsWith(`${normalizedTarget}/`)
	}

	const allNestedUrls = subMenuItems.flatMap((item) => item.items?.map((subItem) => subItem.url) ?? [])

	const hasLongerActiveMatch = (targetPath: string) => {
		const normalizedTarget = normalizePath(targetPath)
		const longerCandidates = [
			...subMenuItems.map((item) => item.url),
			...allNestedUrls,
		].filter((candidate) => normalizePath(candidate).length > normalizedTarget.length)

		return longerCandidates.some((candidate) => isPathActive(candidate))
	}

	return (
		<SidebarGroup className="group-data-[collapsible=icon]:hidden">
			<SidebarGroupLabel>{title}</SidebarGroupLabel>
			<SidebarMenu>
				{subMenuItems.map((item) => (
					<SidebarMenuItem key={item.title}>
						{item.items ? (
							<>
								<SidebarMenuButton
									isActive={isPathActive(item.url) || item.items.some((subItem) => isPathActive(subItem.url))}
								>
									<item.icon />
									<span>{item.title}</span>
								</SidebarMenuButton>
								<SidebarMenuSub>
									{item.items.map((subItem) => (
										<SidebarMenuSubItem key={subItem.title}>
											<SidebarMenuSubButton asChild isActive={isPathActive(subItem.url)}>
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
							<SidebarMenuButton asChild isActive={isPathActive(item.url) && !hasLongerActiveMatch(item.url)}>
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
