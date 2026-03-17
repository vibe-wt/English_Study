import { NextResponse } from "next/server";

import { completePracticeSession } from "@/lib/session-store";

interface RouteContext {
  params: Promise<{
    sessionId: string;
  }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const { sessionId } = await context.params;

  try {
    const record = await completePracticeSession(sessionId);

    return NextResponse.json(record);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to finish the session.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
