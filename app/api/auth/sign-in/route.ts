import { NextResponse } from "next/server";
import { GUEST_MODE_COOKIE_NAME } from "@/lib/access-constants";
import { createSession, findUserByEmail, getSessionCookieName, serializeSession, toPublicUser } from "@/lib/auth-store";
import { verifyPassword } from "@/lib/auth-utils";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string };
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const session = createSession(user);
  const response = NextResponse.json({ user: toPublicUser(user), message: "Signed in." });
  response.cookies.set(getSessionCookieName(), serializeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt)
  });
  response.cookies.set(GUEST_MODE_COOKIE_NAME, "", {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });

  return response;
}
