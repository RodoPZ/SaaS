'use client'
import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '../ui/breadcrumb'

export function Breadcrumbs() {
	const pathname = usePathname()
	const allSegments = pathname.split('/').filter(Boolean)
	const visibleSegments = allSegments.slice(2)
	const t = useTranslations('BreadCrumbs')

	return (
		<Breadcrumb>
			<BreadcrumbList>
				{visibleSegments.map((segment, index) => {
					const isLast = index === visibleSegments.length - 1
					const fullPathIndex = index + 2
					return (
						<Fragment key={`${segment}-${index}`}>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem key={`${segment}-${index}`}>
								<BreadcrumbLink href={`/${allSegments.slice(0, fullPathIndex + 1).join('/')}`}>
									<span className={isLast ? 'font-bold' : ''}>{t.has(segment) ? t(segment) : segment}</span>
								</BreadcrumbLink>
							</BreadcrumbItem>
						</Fragment>
					)
				})}
			</BreadcrumbList>
		</Breadcrumb>
	)
}
