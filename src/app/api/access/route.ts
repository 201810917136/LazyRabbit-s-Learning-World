import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    token?: string;
  } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  const configuredToken = process.env.ACCESS_TOKEN;

  if (
    !configuredToken &&
    process.env.NODE_ENV !== "production" &&
    token.length > 0
  ) {
    const devResponse = NextResponse.json({ ok: true });
    devResponse.cookies.set("access_token", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return devResponse;
  }

  if (!configuredToken || token !== configuredToken) {
    return NextResponse.json({ error: "口令不正确" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("access_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
