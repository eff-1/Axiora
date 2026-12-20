import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow API routes, static assets, and Next.js internals
  const isApi = pathname.startsWith("/api");
  const isStaticOrInternal =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes("."); 

  if (isApi || isStaticOrInternal) {
    return NextResponse.next();
  }

  const publicRoutes = [
    "/product",
    "/solutions",
    "/ai",
    "/pricing",
    "/about",
    "/docs",
    "/contact",
    "/privacy",
    "/terms",
    "/login",
    "/register",
    "/forgot-password",
  ];
  const isPublicRoute =
    pathname === "/" || publicRoutes.some((route) => pathname.startsWith(route));

  // Check session cookie for authentication
  const hasSessionCookie =
    req.cookies.has("authjs.session-token") ||
    req.cookies.has("__Secure-authjs.session-token") ||
    req.cookies.has("next-auth.session-token");

  // Redirect unauthenticated users to login in production mode
  if (!hasSessionCookie && !isPublicRoute && process.env.NODE_ENV === "production") {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
