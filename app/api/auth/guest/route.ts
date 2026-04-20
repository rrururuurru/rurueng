import { NextResponse } from "next/server";
import { GUEST_MODE_COOKIE_NAME } from "@/lib/access-constants";

export async function POST() {
  const response = NextResponse.json({ message: "Guest mode enabled." });
  response.cookies.set(GUEST_MODE_COOKIE_NAME, "1", {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
  return response;
}
