import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-store";
import { saveSnapshotForUser, type ProgressSnapshotInput } from "@/lib/server-progress";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const snapshot = (await request.json()) as ProgressSnapshotInput;
  const record = await saveSnapshotForUser(session.userId, snapshot);
  return NextResponse.json({ record, message: "Progress migrated." });
}
