import { NextResponse } from "next/server";

import { addLearnerTurn } from "@/lib/session-store";
import type { SessionInputMode } from "@/lib/types";

interface RouteContext {
  params: Promise<{
    sessionId: string;
  }>;
}

export async function POST(request: Request, context: RouteContext) {
  const body = (await request.json().catch(() => ({}))) as {
    text?: string;
    inputMode?: SessionInputMode;
  };
  const { sessionId } = await context.params;

  if (body.inputMode === "speech" && !body.text?.trim()) {
    return NextResponse.json(
      { error: "Speech input is reserved for a future provider. Use text input for this MVP." },
      { status: 501 },
    );
  }

  try {
    const transcript = await addLearnerTurn(sessionId, body.text ?? "");

    return NextResponse.json({
      sessionId,
      transcript,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add the message.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
