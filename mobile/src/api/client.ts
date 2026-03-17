import { apiBaseUrl } from "../config";
import type {
  DashboardSnapshot,
  PracticeSession,
  SessionRecord,
  SessionSummary,
} from "../types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as T & { error?: string };

  if (!response.ok) {
    throw new Error(payload.error || "请求失败。");
  }

  return payload;
}

export async function fetchStats(): Promise<DashboardSnapshot> {
  const payload = await request<{ snapshot: DashboardSnapshot }>("/api/stats");
  return payload.snapshot;
}

export async function fetchHistory(): Promise<SessionSummary[]> {
  const payload = await request<{ items: SessionSummary[] }>("/api/history");
  return payload.items;
}

export async function createSession(topic: string): Promise<PracticeSession> {
  return request<PracticeSession>("/api/sessions", {
    method: "POST",
    body: JSON.stringify({ topic, inputMode: "text" }),
  });
}

export async function sendSessionMessage(
  sessionId: string,
  text: string,
): Promise<PracticeSession> {
  return request<PracticeSession>(`/api/sessions/${sessionId}/messages`, {
    method: "POST",
    body: JSON.stringify({ text, inputMode: "text" }),
  });
}

export async function completeSession(sessionId: string): Promise<SessionRecord> {
  return request<SessionRecord>(`/api/sessions/${sessionId}/complete`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function fetchSessionRecord(sessionId: string): Promise<SessionRecord> {
  return request<SessionRecord>(`/api/sessions/${sessionId}`);
}
