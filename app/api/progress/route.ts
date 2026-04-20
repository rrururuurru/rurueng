import { NextResponse } from "next/server";
import { getServerSession, getUserProgressRecord } from "@/lib/auth-store";
import { progressRecordToSnapshot, saveSnapshotForUser, type ProgressSnapshotInput } from "@/lib/server-progress";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const record = await getUserProgressRecord(session.userId);
  if (!record) {
    return NextResponse.json({ snapshot: null });
  }

  return NextResponse.json({ snapshot: progressRecordToSnapshot(record), record });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const snapshot = (await request.json()) as ProgressSnapshotInput;
  const record = await saveSnapshotForUser(session.userId, snapshot);
  return NextResponse.json({ record });
}
