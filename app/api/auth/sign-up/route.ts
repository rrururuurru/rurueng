import { NextResponse } from "next/server";
import { GUEST_MODE_COOKIE_NAME } from "@/lib/access-constants";
import { createUserRecord, createSession, findUserByEmail, getSessionCookieName, serializeSession, toPublicUser } from "@/lib/auth-store";
import { hashPassword } from "@/lib/auth-utils";

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string; email?: string; password?: string; confirmPassword?: string };
  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const confirmPassword = body.confirmPassword ?? "";

  if (!name || !email || !password || !confirmPassword) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  if (password !== confirmPassword) {
    return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUserRecord({ name, email, passwordHash });
  const session = createSession(user);
  const response = NextResponse.json({ user: toPublicUser(user), message: "Account created." });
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
