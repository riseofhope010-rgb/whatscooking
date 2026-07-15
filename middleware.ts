import { NextResponse, type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './lib/i18n/config';

const intlMiddleware = createMiddleware({
  locales: SUPPORTED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'never',
});

const PUBLIC_PATHS = [
  '/',
  '/about',
  '/how-it-works',
  '/recipes',
  '/meal-planning',
  '/what-to-cook',
  '/login',
  '/register',
  '/verify',
  '/onboarding',
];

const AUTHENTICATED_PATHS = [
  '/dashboard',
  '/challenges',
  '/groups',
  '/health',
  '/house',
  '/join',
  '/meals',
  '/network',
  '/notifications',
  '/settings',
  '/setup',
  '/chat',
];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isAuthenticatedPath(pathname: string) {
  return AUTHENTICATED_PATHS.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.includes('.') ||
    pathname.startsWith('/fonts')
  ) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (isAuthenticatedPath(pathname)) {
    return intlMiddleware(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
