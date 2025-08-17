import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/dashboard', '/patients/:path*', '/procedures/:path*', '/my/:path*']
};

export async function middleware(req: NextRequest) {
  const hasSession = req.cookies.get('sb-access-token') || req.cookies.get('sb:token');
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
