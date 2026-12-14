import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { isInternalMemoPath, memoRewritePath } from './features/blog/routes';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

// Keep the deprecated filename until OpenNext supports Next.js Node.js Proxy.
export default function middleware(request: NextRequest) {
  const response = intl(request);
  if (response.headers.has('location')) return response;

  const { pathname, searchParams } = request.nextUrl;
  const target = isInternalMemoPath(pathname)
    ? // The prerendered Memo variants are only reachable through /blog.
      `/${pathname.split('/')[1]}/not-found`
    : memoRewritePath(pathname, searchParams);
  if (!target) return response;

  // Turn next-intl's response into a rewrite, keeping its cookies and headers.
  const url = request.nextUrl.clone();
  url.pathname = target;
  response.headers.set('x-middleware-rewrite', url.toString());
  return response;
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
