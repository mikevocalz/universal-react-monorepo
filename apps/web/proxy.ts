import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse['cookies']['set']>[2];
};

const PROTECTED_PATHS = [
  '/community',
  '/director',
  '/directory',
  '/documents',
  '/home',
  '/member',
  '/practice',
  '/profile',
  '/resources',
  '/search',
  '/songs',
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtectedPath = PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    url,
    anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    return response;
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = '/sign-in';
  redirectUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: [
    '/community/:path*',
    '/director/:path*',
    '/directory/:path*',
    '/documents/:path*',
    '/home/:path*',
    '/member/:path*',
    '/practice/:path*',
    '/profile/:path*',
    '/resources/:path*',
    '/search/:path*',
    '/songs/:path*',
  ],
};
