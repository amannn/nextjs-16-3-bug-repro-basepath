import {NextRequest, NextResponse} from 'next/server';

// A plain proxy (formerly "middleware"):
//   /a -> redirect to /
//   /  -> rewrite to /a   (so `/` is served by the dynamic `/a` page)
//
// `request.nextUrl` is relative to the configured `basePath`, and
// `basePath` is added back when the URL is serialized.
export default function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl;

  if (pathname === '/a') {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  if (pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/a';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/((?!_next|favicon.ico).*)']
};
