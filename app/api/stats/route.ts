import { NextResponse } from "next/server";

import { getDashboardSnapshot, getLearningTrend } from "@/lib/session-store";

export async function GET() {
  return NextResponse.json({
    snapshot: getDashboardSnapshot(),
    trend: getLearningTrend(),
  });
}
