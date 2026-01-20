import { NextRequest, NextResponse } from "next/server"




export const config = {
  matcher: ['/demo/:path*', '/protected/:path*'],
}

export default async function middleware(req: NextRequest) {
  const isProtectedRoute = req.nextUrl.pathname.startsWith('/protected');

  if (isProtectedRoute) {
    const accessToken = req.cookies.get('accessToken');
    const refreshToken = req.cookies.get('refreshToken');

    console.log("middlware accces",accessToken)
    console.log("middlware refresh",refreshToken)

    if (!accessToken && !refreshToken) {
      return NextResponse.redirect(new URL('/redirect?reason=missing_tokens', req.url));
    }
  }

  return NextResponse.next();
}