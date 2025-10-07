'use client'
import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '../ui/breadcrumb'

export function Breadcrumbs() {
	const pathname = usePathname()
	const segments = pathname.split('/').filter(Boolean)
	const t = useTranslations('BreadCrumbs')

	return (
		<Breadcrumb>
			<BreadcrumbList>
				{segments.map((segment, index) => {
					const isLast = index === segments.length - 1
					return (
						<Fragment key={segment}>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem key={segment}>
								<BreadcrumbLink href={`/${segments.slice(0, index + 1).join('/')}`}>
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
