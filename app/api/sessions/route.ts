import { NextResponse } from "next/server";

import { createPracticeSession } from "@/lib/session-store";
import type { SessionInputMode } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    topic?: string;
    inputMode?: SessionInputMode;
  };
  const session = createPracticeSession(body.topic, body.inputMode ?? "text");

  return NextResponse.json(session);
}
