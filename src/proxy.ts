import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_COOKIE = "access_token";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/pets") ||
    pathname.startsWith("/shop") ||
    pathname.startsWith("/teachers") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const configuredToken = process.env.ACCESS_TOKEN;
  if (!configuredToken) {
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.next();
    }
    return NextResponse.json({ error: "ACCESS_TOKEN 未配置" }, { status: 503 });
  }

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (token === configuredToken) {
    return NextResponse.next();
  }

  if (pathname === "/access" || pathname === "/api/access") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const accessUrl = new URL("/access", request.url);
  accessUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(accessUrl);
}
