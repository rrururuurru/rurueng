import { NextResponse } from "next/server";
import { getSessionCookieName } from "@/lib/auth-store";

export async function POST() {
  const response = NextResponse.json({ message: "Signed out." });
  response.cookies.set(getSessionCookieName(), "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
  return response;
}
