import { cookies } from "next/headers";
import { GUEST_MODE_COOKIE_NAME } from "@/lib/access-constants";
import { getCurrentUser } from "@/lib/auth-store";

export async function getAccessState() {
  const cookieStore = await cookies();
  const guestMode = cookieStore.get(GUEST_MODE_COOKIE_NAME)?.value === "1";
  const user = await getCurrentUser();

  return {
    user,
    guestMode,
    isAuthenticated: Boolean(user),
    canOpenLessons: Boolean(user)
  };
}
