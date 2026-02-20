import type { Database } from '@/lib/shared/types/database'
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
	let supabaseResponse = NextResponse.next({
		request,
	})

	// With Fluid compute, don't put this client in a global environment
	// variable. Always create a new one on each request.
	const supabase = createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
		{
			cookies: {
				getAll() {
					return request.cookies.getAll()
				},
				setAll(cookiesToSet) {
					cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
					supabaseResponse = NextResponse.next({
						request,
					})
					cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
				},
			},
		}
	)

	// Do not run code between createServerClient and
	// supabase.auth.getClaims(). A simple mistake could make it very hard to debug
	// issues with users being randomly logged out.

	// IMPORTANT: If you remove getClaims() and you use server-side rendering
	// with the Supabase client, your users may be randomly logged out.
	const { data } = await supabase.auth.getClaims()
	const user = data?.claims

	if (!user && !request.nextUrl.pathname.startsWith('/login') && !request.nextUrl.pathname.startsWith('/auth')) {
		// no user, potentially respond by redirecting the user to the login page
		const url = request.nextUrl.clone()
		url.pathname = '/auth/login'
		return NextResponse.redirect(url)
	}

	if (user && (request.nextUrl.pathname === '/' || request.nextUrl.pathname === '/orgs')) {
		const { data: memberships, error } = await supabase
			.from('user_organization_memberships')
			.select(
				`
				organization:organizations (
					party_id,
					legal_name,
					trade_name,
					party:party (
						slug
					)
				)
			`
			)
			.eq('user_id', user.sub)
			.limit(1)

		if (!error && memberships && memberships.length > 0) {
			type MembershipWithOrg = Database['public']['Tables']['user_organization_memberships']['Row'] & {
				organization:
					| (Database['public']['Tables']['organizations']['Row'] & {
							party: Database['public']['Tables']['party']['Row'] | null
					  })
					| null
			}

			const membership = memberships[0] as unknown as MembershipWithOrg
			const org = membership.organization
			const slug = org?.party?.slug
			if (slug) {
				const url = request.nextUrl.clone()
				url.pathname = `/orgs/${slug}/dashboard`
				return NextResponse.redirect(url)
			}
		}
	}

	// IMPORTANT: You *must* return the supabaseResponse object as it is.
	// If you're creating a new response object with NextResponse.next() make sure to:
	// 1. Pass the request in it, like so:
	//    const myNewResponse = NextResponse.next({ request })
	// 2. Copy over the cookies, like so:
	//    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
	// 3. Change the myNewResponse object to fit your needs, but avoid changing
	//    the cookies!
	// 4. Finally:
	//    return myNewResponse
	// If this is not done, you may be causing the browser and server to go out
	// of sync and terminate the user's session prematurely!

	return supabaseResponse
}
