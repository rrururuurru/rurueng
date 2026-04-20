import type { PublicUser } from "@/lib/auth-types";

export const AUTH_EVENT = "rurueng-auth-updated";
const AUTH_USER_KEY = "rurueng-auth-user";

function dispatchAuthEvent() {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT));
}

export function readClientUser() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as PublicUser) : null;
  } catch {
    return null;
  }
}

export function writeClientUser(user: PublicUser) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  dispatchAuthEvent();
}

export function clearClientUser() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_USER_KEY);
  dispatchAuthEvent();
}
