import { NextResponse } from "next/server";

import { getHistory } from "@/lib/session-store";

export async function GET() {
  return NextResponse.json({
    items: getHistory(),
  });
}
