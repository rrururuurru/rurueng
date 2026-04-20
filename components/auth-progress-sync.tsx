"use client";

import { useEffect } from "react";
import type { PublicUser } from "@/lib/auth-types";
import { clearClientUser, writeClientUser } from "@/lib/client-auth";
import { hydrateProgressSnapshot } from "@/lib/progress";

type AuthProgressSyncProps = {
  user: PublicUser | null;
};

export function AuthProgressSync({ user }: AuthProgressSyncProps) {
  useEffect(() => {
    if (!user) {
      clearClientUser();
      return;
    }

    writeClientUser(user);
    fetch("/api/progress")
      .then((response) => response.json())
      .then((payload) => {
        if (payload.snapshot) {
          hydrateProgressSnapshot(payload.snapshot);
        }
      })
      .catch(() => {
        return undefined;
      });
  }, [user]);

  return null;
}
