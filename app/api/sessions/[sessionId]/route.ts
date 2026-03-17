import { NextResponse } from "next/server";

import { getSessionRecord } from "@/lib/session-store";

interface RouteContext {
  params: Promise<{
    sessionId: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { sessionId } = await context.params;
  const record = getSessionRecord(sessionId);

  if (!record) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  return NextResponse.json(record);
}
